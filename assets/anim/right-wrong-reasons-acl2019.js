/* Right for the Wrong Reasons (McCoy, Pavlick & Linzen, ACL 2019, arXiv:1902.01007)
 * Usage: PaperAnim.mount(document.getElementById('stage'));
 * Scenes: the heuristics on Table 2 examples, MNLI's training bias, HANS
 * construction, BERT's split personality, the MNLI+ fix, and the headline. */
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
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#8b98a5", green: "#3fbf7f"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* word cells with estimated widths (font-size 15 ≈ 8.4px/char) */
  function wordRow(g, x, y, words, color) {
    var cx = x, cells = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i].length * 8.4 + 16;
      var box = S("rect", { x: cx, y: y - 17, width: w - 5, height: 26, rx: 6, fill: "#161d26", stroke: color || C.line, "stroke-width": 1 });
      var tx = TX(g, cx + (w - 5) / 2, y + 2, words[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      cells.push({ box: box, tx: tx });
      cx += w;
    }
    return cells;
  }
  function badge(g, x, y, str, color) {
    var w = str.length * 8.6 + 22;
    var box = S("rect", { x: x, y: y - 19, width: w, height: 28, rx: 14, fill: "none", stroke: color, "stroke-width": 1.6 }, g);
    var tx = TX(g, x + w / 2, y, str, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
    return { box: box, tx: tx, w: w };
  }

  /* ============ scene 1 — same words, different labels ============ */
  step("Table 2, in one picture: both hypothesis pairs use exactly the same content words as their premises. Only word order tells entailment (E) from non-entailment (N) — and the heuristics only see the words.",
    "Same content words in both pairs — the lexical-overlap model predicts entailment for both, wrong on the second.",
    function (g) {
      TX(g, 40, 128, "lexical overlap heuristic — content words shared → predict entailment", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(g, 40, 168, "Premise", { "font-size": 13, fill: C.dim });
      TX(g, 40, 192, "The banker near the judge saw the actor.", { "font-size": 15, fill: C.sub });
      TX(g, 40, 226, "Hypothesis", { "font-size": 13, fill: C.dim });
      var h1 = wordRow(g, 40, 252, ["The", "banker", "saw", "the", "actor."], C.teal);
      var b1 = badge(g, 660, 246, "correct: E", C.green);
      TX(g, 40, 316, "Premise", { "font-size": 13, fill: C.dim });
      TX(g, 40, 340, "The doctors visited the lawyer.", { "font-size": 15, fill: C.sub });
      TX(g, 40, 374, "Hypothesis", { "font-size": 13, fill: C.dim });
      var h2 = wordRow(g, 40, 400, ["The", "lawyer", "visited", "the", "doctors."], C.teal);
      var b2 = badge(g, 660, 394, "correct: N", C.red);
      var wrong = TX(g, 660, 434, "…but the model says E ✗", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var note = TX(g, 40, 462, "all words shared in both rows — word order is the only signal, and the heuristic ignores it", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var a = ease(seg(t, 0, 0.3)), b = ease(seg(t, 0.25, 0.55)), c = ease(seg(t, 0.55, 0.8)), d = ease(seg(t, 0.8, 1));
          h1.forEach(function (cl, i) { cl.box.setAttribute("stroke", i < 5 * a > 0 ? C.teal : C.line); });
          h2.forEach(function (cl, i) { cl.box.setAttribute("stroke", i < 5 * b > 0 ? C.teal : C.line); });
          b1.box.setAttribute("opacity", a); b1.tx.setAttribute("opacity", a);
          b2.box.setAttribute("opacity", b); b2.tx.setAttribute("opacity", b);
          wrong.setAttribute("opacity", c);
          note.setAttribute("opacity", d);
        }
      };
    });

  /* ============ scene 2 — MNLI's training bias ============ */
  step("Why do models learn the shortcut? Count MNLI's training examples: for each heuristic, supporting cases (heuristic right) outnumber contradicting ones by 4–17×. Minimizing loss, a model rationally follows the heuristic.",
    "2,158 vs 261 · 1,274 vs 72 · 1,004 vs 58 — the data itself pays models to shortcut.",
    function (g) {
      var data = [["Lexical overlap", 2158, 261], ["Subsequence", 1274, 72], ["Constituent", 1004, 58]];
      S("rect", { x: 620, y: 118, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 642, 130, "supporting the heuristic", { "font-size": 14, fill: C.sub });
      S("rect", { x: 620, y: 142, width: 14, height: 14, rx: 3, fill: C.red }, g);
      TX(g, 642, 154, "contradicting it", { "font-size": 14, fill: C.sub });
      var base = 440, scale = 250 / 2158, bars = [];
      for (var i = 0; i < 3; i++) {
        var gx = 170 + i * 290;
        var b1 = S("rect", { x: gx - 76, y: base, width: 68, height: 0, rx: 4, fill: C.teal }, g);
        var b2 = S("rect", { x: gx + 8, y: base, width: 68, height: 0, rx: 4, fill: C.red }, g);
        var v1 = TX(g, gx - 42, base, String(data[i][1]), { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        var v2 = TX(g, gx + 42, base, String(data[i][2]), { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
        TX(g, gx, 470, data[i][0], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, h1: data[i][1] * scale, h2: data[i][2] * scale });
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var mult = TX(g, 620, 210, "8.3×  ·  17.7×  ·  17.3×", { "font-size": 22, "font-weight": 800, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(seg(t, i * 0.18, i * 0.18 + 0.4));
            var B = bars[i];
            B.b1.setAttribute("height", B.h1 * e); B.b1.setAttribute("y", base - B.h1 * e);
            B.v1.setAttribute("y", base - B.h1 * e - 8); B.v1.setAttribute("opacity", e > 0.95 ? 1 : 0);
            var e2 = ease(seg(t, 0.3 + i * 0.18, 0.3 + i * 0.18 + 0.4));
            B.b2.setAttribute("height", Math.max(B.h2 * e2, 2)); B.b2.setAttribute("y", base - Math.max(B.h2 * e2, 2));
            B.v2.setAttribute("y", base - B.h2 * e2 - 8); B.v2.setAttribute("opacity", e2 > 0.95 ? 1 : 0);
          }
          mult.setAttribute("opacity", ease(seg(t, 0.85, 1)));
        }
      };
    });

  /* ============ scene 3 — building HANS ============ */
  step("HANS is built the other way around: 10 templates per heuristic (5 support, 5 contradict), each filled 1,000 times with words seen ≥50× in MNLI training, keeping only pairs where the heuristic predicts the WRONG label.",
    "30 sub-components × 1,000 pairs = 30,000 examples where the shortcut is guaranteed wrong — chance is 50%.",
    function (g) {
      TX(g, 40, 128, "3 heuristics × 10 templates × 1,000 fillings", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var rows = [["lexical overlap", "subject/object swaps"], ["subsequence", "verb-phrase inclusion"], ["constituent", "relative-clause embedding"]];
      var rowEls = [];
      for (var i = 0; i < 3; i++) {
        var y = 165 + i * 46;
        var t1 = TX(g, 40, y, rows[i][0], { "font-size": 15, fill: C.ink });
        var t2 = TX(g, 210, y, "→ 10 templates, e.g. " + rows[i][1], { "font-size": 14, fill: C.sub });
        rowEls.push(t1, t2);
      }
      var grid = [];
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 6; c++) {
          var cell = S("rect", { x: 560 + c * 56, y: 140 + r * 44, width: 48, height: 36, rx: 6, fill: "#161d26", stroke: C.line }, g);
          TX(g, 584 + c * 56, 163 + r * 44, String(r * 6 + c + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
          grid.push(cell);
        }
      }
      TX(g, 728, 388, "30 sub-components · 1,000 pairs each", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 40, 330, "Example (↛ lexical overlap):", { "font-size": 14, fill: C.dim });
      TX(g, 40, 360, "The doctors visited the lawyer.  ↛  The lawyer visited the doctors.", { "font-size": 16, fill: C.ink });
      var tag = badge(g, 40, 398, "correct label: N — heuristic says E", C.red);
      var cnt = TX(g, 40, 452, "30,000 examples · models must ignore the words to pass", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var gl = ease(seg(t, 0.3, 0.85));
          grid.forEach(function (cell, i) {
            var on = (i / 30) < gl;
            cell.setAttribute("fill", on ? "#123529" : "#161d26");
            cell.setAttribute("stroke", on ? C.teal : C.line);
          });
          tag.box.setAttribute("opacity", ease(seg(t, 0.5, 0.7))); tag.tx.setAttribute("opacity", ease(seg(t, 0.5, 0.7)));
          cnt.setAttribute("opacity", ease(seg(t, 0.85, 1)));
        }
      };
    });

  /* ============ scene 4 — BERT's split personality ============ */
  step("Test BERT on MNLI: 0.84. Break the same test by the heuristics: wherever the heuristic is right, BERT scores 0.95–0.99; wherever it lies, 0.04–0.16. Humans manage 76–97%.",
    "BERT: 0.95/0.99/0.98 when the heuristic is right vs 0.16/0.04/0.16 when it lies — chance is 0.50.",
    function (g) {
      TX(g, 40, 124, "BERT: one strong number, two opposite behaviors", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var vals = [0.84, 0.95, 0.99, 0.98, 0.16, 0.04, 0.16];
      var cols = [C.gray, C.teal, C.teal, C.teal, C.red, C.red, C.red];
      var labs = ["MNLI test", "→Lex", "→Subseq", "→Const", "↛Lex", "↛Subseq", "↛Const"];
      var base = 430, scale = 236, bars = [];
      S("line", { x1: 50, y1: base - scale * 0.5, x2: 680, y2: base - scale * 0.5, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "6 5" }, g);
      TX(g, 686, base - scale * 0.5 + 5, "chance 0.50", { "font-size": 13, fill: C.dim });
      for (var i = 0; i < 7; i++) {
        var x = 70 + i * 88, h = vals[i] * scale;
        var r = S("rect", { x: x, y: base, width: 66, height: 0, rx: 4, fill: cols[i] }, g);
        var v = TX(g, x + 33, base - h - 8, vals[i].toFixed(2), { "font-size": 14, "font-weight": 700, fill: cols[i], "text-anchor": "middle", opacity: 0 });
        TX(g, x + 33, 458, labs[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bars.push({ r: r, v: v, h: h });
      }
      S("line", { x1: 50, y1: base, x2: 680, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var br1 = TX(g, 290, 158, "heuristic RIGHT → 0.95–0.99", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var br2 = TX(g, 554, 158, "heuristic WRONG → 0.04–0.16", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      S("rect", { x: 706, y: 140, width: 214, height: 150, rx: 10, fill: "#131a22", stroke: C.line }, g);
      TX(g, 724, 170, "Humans on HANS", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 724, 202, "95 MTurk workers:  76%", { "font-size": 14, fill: C.sub });
      TX(g, 724, 228, "3 linguists:  97%", { "font-size": 14, fill: C.sub });
      TX(g, 724, 262, "DA · ESIM · SPINN:", { "font-size": 13, fill: C.dim });
      TX(g, 724, 282, "↛ columns ≤ 0.11", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 7; i++) {
            var e = ease(seg(t, i * 0.09, i * 0.09 + 0.3));
            var B = bars[i];
            B.r.setAttribute("height", Math.max(B.h * e, 2)); B.r.setAttribute("y", base - Math.max(B.h * e, 2));
            B.v.setAttribute("y", base - B.h * e - 8); B.v.setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          br1.setAttribute("opacity", ease(seg(t, 0.72, 0.85)));
          br2.setAttribute("opacity", ease(seg(t, 0.72, 0.85)));
        }
      };
    });

  /* ============ scene 5 — the MNLI+ fix ============ */
  step("The fix is embarrassingly simple: add 30,000 HANS-style examples (~8% of MNLI's 392,702). Retrain: all six ↛ columns reach 1.00, MNLI test stays flat, and the skill transfers to external data.",
    "30,000 extra examples erase the shortcut: ↛ columns → 1.00, transfer 0.28 → 0.73, MNLI test 84.1 → 84.4.",
    function (g) {
      TX(g, 40, 124, "MNLI+ = MNLI + 30,000 HANS examples", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var base = 440, scale = 250;
      var before = [0.16, 0.04, 0.16], labs = ["↛Lex", "↛Subseq", "↛Const"], bars = [];
      for (var i = 0; i < 3; i++) {
        var x = 90 + i * 130;
        S("rect", { x: x - 7, y: base - before[i] * scale, width: 98, height: before[i] * scale, rx: 4, fill: "none", stroke: C.dim, "stroke-dasharray": "5 4" }, g);
        var r = S("rect", { x: x, y: base, width: 84, height: 0, rx: 4, fill: C.teal }, g);
        var v = TX(g, x + 42, base - 10, "1.00", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        TX(g, x + 42, 468, labs[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        bars.push({ r: r, v: v });
      }
      S("line", { x1: 60, y1: base, x2: 480, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 155, 158, "BERT ↛ accuracy", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 560, y: 140, width: 350, height: 190, rx: 10, fill: "#131a22", stroke: C.line }, g);
      var rows = [
        ["MNLI test (BERT)", "84.1  →  84.4", C.teal],
        ["Transfer, non-entailed", "0.28  →  0.73", C.teal],
        ["ESIM, SPINN, BERT ↛ cols", "→  1.00", C.teal]
      ];
      var rowEls = [];
      for (var j = 0; j < 3; j++) {
        var y = 180 + j * 56;
        TX(g, 580, y, rows[j][0], { "font-size": 14, fill: C.sub });
        var tv = TX(g, 580, y + 24, rows[j][1], { "font-size": 17, "font-weight": 700, fill: rows[j][2], opacity: 0 });
        rowEls.push(tv);
      }
      TX(g, 560, 360, "dashed = trained on MNLI only", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(seg(t, i * 0.14, i * 0.14 + 0.42));
            var B = bars[i];
            B.r.setAttribute("height", scale * e); B.r.setAttribute("y", base - scale * e);
            B.v.setAttribute("y", base - scale * e - 8); B.v.setAttribute("opacity", e > 0.95 ? 1 : 0);
          }
          for (var j = 0; j < 3; j++) rowEls[j].setAttribute("opacity", ease(seg(t, 0.5 + j * 0.16, 0.62 + j * 0.16)));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("The lasting lesson: a model can ace MNLI at 84% while failing the same sentences when the shortcut misleads it. High benchmark accuracy does not prove the right mechanism.",
    "Benchmark scores can hide wrong-reason solutions — pair them with adversarial diagnostics like HANS.",
    function (g) {
      TX(g, 480, 200, "Right for the wrong reasons.", { "font-size": 42, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var sub = TX(g, 480, 244, "A high benchmark score can hide the wrong solution.", { "font-size": 18, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var stats = [["84%", "MNLI test — BERT", C.gray], ["4–16%", "HANS where heuristics lie", C.red], ["100%", "after MNLI+ augmentation", C.teal]];
      var boxes = [];
      for (var i = 0; i < 3; i++) {
        var x = 60 + i * 295;
        var bx = S("rect", { x: x, y: 290, width: 260, height: 84, rx: 10, fill: "#131a22", stroke: C.line }, g);
        var v = TX(g, x + 130, 330, stats[i][0], { "font-size": 26, "font-weight": 800, fill: stats[i][2], "text-anchor": "middle", opacity: 0 });
        var l = TX(g, x + 130, 358, stats[i][1], { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        boxes.push([bx, v, l]);
      }
      var note = TX(g, 480, 440, "Diagnose before you trust: test every model where its shortcut must fail.", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          sub.setAttribute("opacity", ease(seg(t, 0.15, 0.4)));
          for (var i = 0; i < 3; i++) {
            var e = ease(seg(t, 0.35 + i * 0.14, 0.5 + i * 0.14));
            boxes[i][1].setAttribute("opacity", e); boxes[i][2].setAttribute("opacity", e);
            boxes[i][0].setAttribute("stroke", e > 0.9 ? C.teal : C.line);
          }
          note.setAttribute("opacity", ease(seg(t, 0.8, 1)));
        }
      };
    });

  /* ================= mount / controls ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "HANS: right for the wrong reasons", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "McCoy, Pavlick & Linzen · ACL 2019 · syntactic heuristics fool strong NLI models", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: s.build(g), s: s };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    ctl.innerHTML =
      "<style>.pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:9px;border:1px solid #2b3644;background:#1a222c;color:#dbe4ee;font-size:15px;cursor:pointer;}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff;}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#082620;font-weight:700;}</style>" +
      "<button type='button' data-a='prev'>‹ Prev</button>" +
      "<button type='button' class='pwa-play' data-a='play'>▶ Play</button>" +
      "<button type='button' data-a='next'>Next ›</button>" +
      "<div data-r='cap' style='flex:1 1 320px;font-size:15px;color:#c6d0da;min-width:220px;'></div>" +
      "<div data-r='ind' style='font-size:14px;color:#7d8a97;white-space:nowrap;'></div>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r=cap]");
    var indTx = ctl.querySelector("[data-r=ind]");
    var bPlay = ctl.querySelector("[data-a=play]");

    var idx = 0, t = 0, playing = false, last = 0, raf = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].s.footer;
      capTx.textContent = scenes[idx].s.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPlay.textContent = playing ? "❚❚ Pause" : "▶ Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; }
      else if (a === "next") { idx = (idx + 1) % STEPS.length; t = 1; }
      else { playing = !playing; if (playing && t >= 1) t = 0; last = 0; }
      render();
    });

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.parentNode && root.parentNode.removeChild(root);
    };
    render();
  }

  window.PaperAnim = { mount: mount };
})();