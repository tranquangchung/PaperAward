/* self-consistency-iclr2023 — animated paper explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/electra-iclr2020.js.
 * Usage: <script src="assets/anim/self-consistency-iclr2023.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — one fragile greedy path ============ */
  step("Greedy chain-of-thought walks ONE path — one wrong step and the answer is wrong.",
    "no backtracking, no second opinion: the most-likely token is taken at every single step",
    function (g) {
      TX(g, 60, 132, "question", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 146, width: 840, height: 52, rx: 9, fill: "#161d26", stroke: C.line }, g);
      TX(g, 80, 178, "A baker sells loaves for $4. She bakes 6 loaves, then 3 more. How many dollars in total?", { "font-size": 17, fill: C.ink });

      var chips = [
        ["6 + 3 = 9 loaves", C.teal, "#16231f"],
        ["6 × $4 = $24", C.red, "#251a20"],
        ["The answer is 24", C.red, "#251a20"]
      ];
      var rects = [], texts = [], i;
      for (i = 0; i < 3; i++) {
        rects.push(S("rect", { x: 60 + i * 300, y: 226, width: 260, height: 58, rx: 9, fill: chips[i][2], stroke: chips[i][1], "stroke-width": 2, opacity: 0 }, g));
        texts.push(TX(g, 190 + i * 300, 262, chips[i][0], { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: chips[i][1], opacity: 0 }));
      }
      var arrowE = TX(g, 880, 262, "→", { "font-size": 24, fill: C.dim });
      TX(g, 60, 316, "argmax token at every step — the path that skips \u201c+3\u201d is taken anyway.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var bad = TX(g, 60, 348, "one fragile decode · answer $24 — but the truth is $36 (9 × $4)", { "font-size": 17, "font-weight": 700, fill: C.red, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "reasoning paths sampled" },
        { x: 480, c: C.red, label: "greedy answer" },
        { x: 780, c: C.teal, label: "correct answer" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            var p = clamp(e * 4 - i2 * 0.5, 0, 1);
            rects[i2].setAttribute("opacity", p);
            texts[i2].setAttribute("opacity", p);
          }
          bad.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["1", "$24", "$36"]);
        }
      };
    });

  /* ============ scene 2 — sample diverse paths ============ */
  step("Replace greedy decoding with sampling: m = 40 diverse paths, same prompt each time.",
    "temperature 0.5 with top-k 40 (PaLM-540B: T = 0.7) — diversity is the mechanism, not a bug",
    function (g) {
      var paths = [
        ["6 + 3 = 9 loaves", "9 × $4 = $36", "36", C.teal],
        ["morning 6, +3 = 9", "$4 × 9 = $36", "36", C.teal],
        ["only 6 loaves sold", "6 × $4 = $24", "24", C.red],
        ["reads price as $5", "3 × $5 = $15", "15", C.red],
        ["3 + 6 = 9; 4 × 9", "same, other order", "36", C.teal]
      ];
      var rects = [], texts = [], chips = [], i;
      for (i = 0; i < 5; i++) {
        var x = 60 + i * 172;
        rects.push(S("rect", { x: x, y: 126, width: 158, height: 132, rx: 9, fill: "#161d26", stroke: C.line, opacity: 0 }, g));
        texts.push(TX(g, x + 79, 152, "path " + (i + 1), { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
        texts.push(TX(g, x + 79, 178, paths[i][0], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        texts.push(TX(g, x + 79, 198, paths[i][1], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        chips.push(S("rect", { x: x + 34, y: 214, width: 90, height: 30, rx: 7, fill: "none", stroke: paths[i][3], "stroke-width": 2, opacity: 0 }, g));
        texts.push(TX(g, x + 79, 235, "$" + paths[i][2], { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: paths[i][3], opacity: 0 }));
      }
      /* 40 sampled outputs as a dot grid */
      var dots = [], j;
      for (j = 0; j < 40; j++) {
        dots.push(S("circle", { cx: 66 + (j % 20) * 18, cy: 300 + Math.floor(j / 20) * 22, r: 5, fill: j < 15 ? C.teal : C.grey, opacity: 0 }, g));
      }
      var lbl = TX(g, 440, 312, "… 40 outputs sampled from the same prompt — 5 shown above (3 of them land on $36)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note = TX(g, 60, 372, "no prompt edits, no retraining: one frozen model, stochastic decoder, 40 draws", { "font-size": 16, "font-weight": 700, fill: C.blue, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "paths sampled (m)" },
        { x: 480, c: C.orange, label: "temperature (UL2 / LaMDA)" },
        { x: 780, c: C.blue, label: "top-k" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rects.length; i2++) rects[i2].setAttribute("opacity", clamp(e * 10 - i2 * 1.2, 0, 1));
          for (i2 = 0; i2 < texts.length; i2++) texts[i2].setAttribute("opacity", clamp(e * 10 - i2 * 0.8, 0, 1));
          for (i2 = 0; i2 < chips.length; i2++) chips[i2].setAttribute("opacity", clamp(e * 6 - 2 - i2, 0, 1));
          for (i2 = 0; i2 < dots.length; i2++) dots[i2].setAttribute("opacity", clamp(e * 3 - 1.2 - i2 * 0.05, 0, 1));
          lbl.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["40", "0.5", "40"]);
        }
      };
    });

  /* ============ scene 3 — parse the answers ============ */
  step("Parse each path: everything after \u201cThe answer is\u201d becomes one vote. The reasoning is thrown away.",
    "the paths are marginalized out — a task-dependent parser is the only per-task code, and it is trivial",
    function (g) {
      var rows = [
        ["…6 + 3 = 9 … The answer is 36.", "36", C.teal],
        ["…morning 6 + 3 = 9 … The answer is 36.", "36", C.teal],
        ["…only 6 loaves … The answer is 24.", "24", C.red],
        ["…$5 per loaf … The answer is 15.", "15", C.red],
        ["…3 + 6 = 9 … The answer is 36.", "36", C.teal]
      ];
      var els = [], i;
      for (i = 0; i < 5; i++) {
        var y = 126 + i * 44;
        els.push(S("rect", { x: 60, y: y, width: 520, height: 34, rx: 7, fill: "#161d26", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 76, y + 23, rows[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        els.push(S("path", { d: "M588 " + (y + 17) + " L636 " + (y + 17), stroke: C.dim, "stroke-width": 2, fill: "none", opacity: 0 }, g));
        els.push(S("rect", { x: 648, y: y + 2, width: 76, height: 30, rx: 7, fill: "none", stroke: rows[i][2], "stroke-width": 2, opacity: 0 }, g));
        els.push(TX(g, 686, y + 24, "$" + rows[i][1], { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 760, 143, "votes", { "font-size": 14, "font-weight": 700, fill: C.dim });
      var m1 = TX(g, 60, 372, "argmax_a  Σᵢ 𝟙(aᵢ = a)   —   one path, exactly one vote", { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "paths parsed" },
        { x: 480, c: C.purple, label: "training data needed" },
        { x: 780, c: C.orange, label: "model calls per path" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < els.length; i2++) els[i2].setAttribute("opacity", clamp(e * 8 - Math.floor(i2 / 5) * 1.2, 0, 1));
          m1.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          ctr.set(["40", "0", "1"]);
        }
      };
    });

  /* ============ scene 4 — majority vote ============ */
  step("Majority vote: $36 collects 3 of 5 votes and wins — the committee overrules each bad path.",
    "averaged over 10 runs the std is ≤ 0.5 points on every task — the vote is stable",
    function (g) {
      TX(g, 60, 132, "tally of final answers", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [["$36", 3, C.teal], ["$24", 1, C.grey], ["$15", 1, C.grey]];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        var y = 156 + i * 52;
        bars.push(S("rect", { x: 150, y: y, width: 0, height: 34, rx: 7, fill: rows[i][2] }, g));
        labs.push(TX(g, 138, y + 24, rows[i][0], { "font-size": 18, "font-weight": 800, "text-anchor": "end", fill: rows[i][2] }));
        labs.push(TX(g, 162, y + 24, "", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      var win = S("rect", { x: 560, y: 150, width: 340, height: 100, rx: 12, fill: "#16231f", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var win1 = TX(g, 730, 192, "final answer:  $36", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var win2 = TX(g, 730, 226, "9 loaves × $4 — correct", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var why = TX(g, 60, 348, "correct paths disagree in wording but agree on the answer; wrong paths scatter.", { "font-size": 16, fill: C.sub, opacity: 0 });
      var why2 = TX(g, 60, 376, "the majority is right more often than any single decode — a \u201cself-ensemble\u201d of one model.", { "font-size": 16, "font-weight": 700, fill: C.blue, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "votes for $36" },
        { x: 480, c: C.orange, label: "votes cast" },
        { x: 780, c: C.blue, label: "std over 10 runs" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            var p = clamp(e * 3 - i2 * 0.5, 0, 1);
            bars[i2].setAttribute("width", rows[i2][1] * 110 * p);
            labs[i2 * 2 + 1].setAttribute("opacity", p);
            labs[i2 * 2 + 1].textContent = rows[i2][1] + (rows[i2][1] === 1 ? " vote" : " votes");
          }
          win.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          win1.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          win2.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          why.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          why2.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["3 / 5", "5", "≤ 0.5"]);
        }
      };
    });

  /* ============ scene 5 — weighting votes fails ============ */
  step("Weighting each vote by its path probability does NOT help — plain counting wins.",
    "Table 1 (GSM8K, PaLM-540B): normalized path probabilities are too alike to separate right from wrong",
    function (g) {
      TX(g, 60, 132, "aggregation strategies — GSM8K accuracy", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        ["majority vote", 74.4, C.teal],
        ["weighted, normalized", 74.1, C.blue],
        ["weighted, unnormalized", 59.9, C.orange],
        ["weighted average", 22.1, C.red]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 4; i++) {
        var y = 156 + i * 52;
        bars.push(S("rect", { x: 300, y: y, width: 0, height: 34, rx: 7, fill: rows[i][2] }, g));
        labs.push(TX(g, 288, y + 24, rows[i][0], { "font-size": 15, "text-anchor": "end", fill: C.sub }));
        labs.push(TX(g, 312, y + 24, "", { "font-size": 15, "font-weight": 800, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, 60, 380, "raw token products are length-biased; length-normalized scores are nearly equal across paths — weighting adds noise, not signal.", { "font-size": 15, fill: C.dim, opacity: 0 });

      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "majority vote" },
        { x: 480, c: C.blue, label: "normalized weighting" },
        { x: 780, c: C.red, label: "weighted average" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var p = clamp(e * 3 - i2 * 0.4, 0, 1);
            bars[i2].setAttribute("width", rows[i2][1] * 6.4 * p);
            labs[i2 * 2 + 1].setAttribute("opacity", clamp(p * 2 - 0.8, 0, 1));
            labs[i2 * 2 + 1].textContent = rows[i2][1].toFixed(1);
          }
          note.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["74.4", "74.1", "22.1"]);
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Headline: GSM8K with PaLM-540B — greedy CoT 56.5% becomes 74.4% with self-consistency.",
    "+17.9 points absolute, no fine-tuning, no extra labels — only a different decoder and a vote",
    function (g) {
      TX(g, 60, 130, "GSM8K accuracy — PaLM-540B", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var bars = [
        { x: 130, v: 56.5, c: C.grey, lbl: "greedy CoT" },
        { x: 330, v: 74.4, c: C.teal, lbl: "self-consistency (40 paths)" }
      ];
      var rects = [], tops = [], i;
      for (i = 0; i < 2; i++) {
        rects.push(S("rect", { x: bars[i].x, y: 400, width: 130, height: 0, rx: 8, fill: bars[i].c }, g));
        tops.push(TX(g, bars[i].x + 65, 0, bars[i].lbl, { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      }
      var gain = S("path", { d: "M262 252 C 298 222, 352 222, 388 198", stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var gainTx = TX(g, 292, 216, "+17.9", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });

      TX(g, 560, 150, "other benchmarks (GPT-3 cd-002)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var gains = [["AQuA", "+12.2"], ["SVAMP", "+11.0"], ["StrategyQA", "+6.4"], ["ARC-challenge", "+3.9"]];
      var rowsEl = [];
      for (i = 0; i < 4; i++) {
        rowsEl.push(TX(g, 570, 190 + i * 40, gains[i][0], { "font-size": 16, fill: C.sub, opacity: 0 }));
        rowsEl.push(TX(g, 900, 190 + i * 40, gains[i][1], { "font-size": 18, "font-weight": 800, "text-anchor": "end", fill: C.teal, opacity: 0 }));
      }
      rowsEl.push(TX(g, 570, 380, "all four improve — the vote generalizes.", { "font-size": 15, "font-weight": 700, fill: C.blue, opacity: 0 }));

      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "greedy CoT" },
        { x: 480, c: C.teal, label: "self-consistency" },
        { x: 780, c: C.orange, label: "absolute gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 2; i2++) {
            var p = clamp(e * 3 - i2 * 0.6, 0, 1);
            var h = bars[i2].v * 3 * p;
            rects[i2].setAttribute("height", h);
            rects[i2].setAttribute("y", 400 - h);
          }
          tops[0].setAttribute("y", 400 - bars[0].v * 3 * clamp(e * 3, 0, 1) - 10);
          tops[1].setAttribute("y", 400 - bars[1].v * 3 * clamp(e * 3 - 0.6, 0, 1) - 10);
          tops[0].setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          tops[1].setAttribute("opacity", clamp(e * 3 - 1.1, 0, 1));
          gain.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          gainTx.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          for (i2 = 0; i2 < rowsEl.length; i2++) rowsEl[i2].setAttribute("opacity", clamp(e * 3 - 1 - i2 * 0.25, 0, 1));
          ctr.set(["56.5", "74.4", "+17.9"]);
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
    TX(svg, 40, 54, "One fragile CoT path, rescued by a vote", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sample 40 chain-of-thought paths instead of one, parse the answers, and majority-vote — +17.9 on GSM8K.", { "font-size": 17, fill: C.sub });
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