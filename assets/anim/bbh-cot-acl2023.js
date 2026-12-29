/* assets/anim/bbh-cot-acl2023.js - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/edm-neurips2022.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/edm-neurips2022.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  /* ================= scene 1 — the curation funnel ================= */
  step(
    "BBH is built by filtering, not inventing: five mechanical cuts take BIG-Bench from 200+ tasks down to the 23 where the best prior model still lost to an average human rater.",
    "curation funnel: 200+ → 85 → 78 → 36 → 23",
    function (g) {
      var cx = 380;
      var ws = [560, 470, 390, 300, 210];
      var labels = [
        "200+ BIG-Bench crowd-sourced tasks",
        "85 tasks with at least 103 examples",
        "78 with human baselines + clean scoring",
        "36 tasks below avg human rater",
        "23 BBH tasks (27 subtasks)"
      ];
      var filters = [
        "keep: 3 exemplars + 100 evals",
        "keep: human baselines + clean scoring",
        "drop: prior model beat avg human",
        "drop: 13 extremely-difficult tasks"
      ];
      var bars = [], filt = [];
      var i;
      for (i = 0; i < 5; i++) {
        var y = 110 + i * 58;
        var col = (i === 4) ? C.teal : C.gray;
        var r = S("rect", { x: cx - ws[i] / 2, y: y, width: ws[i], height: 44, rx: 8, fill: col }, g);
        if (i === 4) r.setAttribute("stroke", C.teal), r.setAttribute("stroke-width", "2");
        var tx = TX(g, cx, y + 28, labels[i], { "font-size": 13.5, "font-weight": 700, fill: (i === 4) ? C.bg : C.ink, "text-anchor": "middle" });
        bars.push([r, tx]);
        if (i < 4) {
          var a = arrow(g, cx, y + 45, cx, y + 57, C.dim);
          bars.push(a);
        }
      }
      for (i = 0; i < 4; i++) {
        var fy = 110 + i * 58 + 44 + 7;
        filt.push(TX(g, 690, fy + 5, filters[i], { "font-size": 12, fill: C.dim }));
      }
      var note = TX(g, 70, 424, "Every cut is mechanical - the paper creates no new tasks, it re-screens BIG-Bench so the score measures real model failures.", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var i;
          for (i = 0; i < bars.length; i++) {
            var o = clamp(t * 2.6 - i * 0.16, 0, 1);
            var el = bars[i];
            if (el.length) { el[0].setAttribute("opacity", o); el[1].setAttribute("opacity", o); }
            else { el[0].setAttribute("opacity", o); el[1].setAttribute("opacity", o); }
          }
          for (i = 0; i < filt.length; i++) filt[i].setAttribute("opacity", clamp(t * 2.2 - 0.5 - i * 0.2, 0, 1));
          note.setAttribute("opacity", clamp(t * 2.6 - 1.6, 0, 1));
        }
      };
    });

  /* ================= scene 2 — answer-only vs CoT ================= */
  step(
    "Both regimes share the same three hand-written exemplars; chain-of-thought just expands each one with a short reasoning chain. Scoring stays deterministic: greedy decoding, the answer is extracted after 'the answer is', then exact-matched.",
    "protocol: greedy decoding, exact match, 6,511 examples, $195.33 per run",
    function (g) {
      var top = TX(g, 480, 104, "the same 3 exemplars, each expanded with a hand-written reasoning chain", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var lBox = S("rect", { x: 70, y: 112, width: 380, height: 208, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      var lHead = TX(g, 88, 140, "ANSWER-ONLY", { "font-size": 14, "font-weight": 800, fill: C.blue });
      var lLines = [];
      var lTxt = ["task description", "exemplar 1:  input → answer", "exemplar 2:  input → answer", "exemplar 3:  input → answer", "test input → answer"];
      var li, ly = [170, 196, 220, 244, 280];
      for (li = 0; li < 5; li++) {
        lLines.push(TX(g, 88, ly[li], lTxt[li], { "font-size": 13.5, fill: (li === 4) ? C.ink : C.sub, "font-weight": (li === 4) ? 700 : 400 }));
      }
      var rBox = S("rect", { x: 510, y: 112, width: 380, height: 208, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var rHead = TX(g, 528, 140, "CHAIN-OF-THOUGHT", { "font-size": 14, "font-weight": 800, fill: C.teal });
      var rLines = [];
      var rTxt = ["task description", "exemplar 1: input → chain → answer", "exemplar 2: input → chain → answer", "exemplar 3: input → chain → answer", "test input → step-by-step → answer"];
      for (li = 0; li < 5; li++) {
        rLines.push(TX(g, 528, ly[li], rTxt[li], { "font-size": 13.5, fill: (li === 4) ? C.ink : C.sub, "font-weight": (li === 4) ? 700 : 400 }));
      }
      var chips = [];
      var chipDef = [
        ["greedy decoding", "temperature 0"],
        ["extract after", "'the answer is'"],
        ["exact match vs gold", "6,511 examples"],
        ["$195.33 per full run", "on text-davinci-002"]
      ];
      var pLab = TX(g, 70, 356, "Protocol - identical for all 10 models:", { "font-size": 12.5, fill: C.dim });
      for (li = 0; li < 4; li++) {
        var cxx = 70 + li * 215;
        var cr = S("rect", { x: cxx, y: 366, width: 195, height: 46, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g);
        var c1 = TX(g, cxx + 12, 385, chipDef[li][0], { "font-size": 12.5, "font-weight": 700, fill: C.ink });
        var c2 = TX(g, cxx + 12, 403, chipDef[li][1], { "font-size": 12, fill: C.dim });
        chips.push([cr, c1, c2]);
      }
      return {
        update: function (t) {
          lBox.setAttribute("opacity", clamp(t * 3, 0, 1));
          lHead.setAttribute("opacity", clamp(t * 3 - 0.15, 0, 1));
          var i;
          for (i = 0; i < 5; i++) lLines[i].setAttribute("opacity", clamp(t * 2.6 - 0.3 - i * 0.12, 0, 1));
          top.setAttribute("opacity", clamp(t * 2.4 - 0.8, 0, 1));
          rBox.setAttribute("opacity", clamp(t * 2.4 - 1.0, 0, 1));
          rHead.setAttribute("opacity", clamp(t * 2.4 - 1.1, 0, 1));
          for (i = 0; i < 5; i++) rLines[i].setAttribute("opacity", clamp(t * 2.8 - 1.2 - i * 0.1, 0, 1));
          pLab.setAttribute("opacity", clamp(t * 2.8 - 1.8, 0, 1));
          for (i = 0; i < 4; i++) {
            var o = clamp(t * 4.5 - 2.4 - i * 0.35, 0, 1);
            chips[i][0].setAttribute("opacity", o);
            chips[i][1].setAttribute("opacity", o);
            chips[i][2].setAttribute("opacity", o);
          }
        }
      };
    });

  /* ================= scene 3 — Table 2 bars vs human lines ================= */
  step(
    "Table 2: chain-of-thought lifts every large model. Codex with CoT averages 73.9% - above the 67.7% average human rater on 17 of 23 tasks - but the 94.4% best-human line is still far away.",
    "Table 2: BBH accuracy vs human baselines",
    function (g) {
      var x0 = 230, sc = 6.4;
      var legA = S("rect", { x: 230, y: 92, width: 14, height: 10, rx: 2, fill: C.blue }, g);
      var legAt = TX(g, 250, 101, "answer-only", { "font-size": 12, fill: C.sub });
      var legB = S("rect", { x: 350, y: 92, width: 14, height: 10, rx: 2, fill: C.teal }, g);
      var legBt = TX(g, 370, 101, "CoT", { "font-size": 12, fill: C.sub });
      var avgL = S("line", { x1: x0 + 67.7 * sc, y1: 108, x2: x0 + 67.7 * sc, y2: 396, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var avgT = TX(g, x0 + 67.7 * sc, 122, "avg human 67.7", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle" });
      var maxL = S("line", { x1: x0 + 94.4 * sc, y1: 108, x2: x0 + 94.4 * sc, y2: 396, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var maxT = TX(g, x0 + 94.4 * sc, 122, "max human 94.4", { "font-size": 11.5, fill: C.red, "text-anchor": "middle" });
      var rows = [
        ["Best prior result", 50.9, C.gray, "0 of 23"],
        ["PaLM 540B, answer-only", 52.3, C.blue, "6 of 23"],
        ["PaLM 540B, CoT", 65.2, C.teal, "10 of 23"],
        ["davinci-002, answer-only", 51.8, C.blue, "4 of 23"],
        ["davinci-002, CoT", 68.4, C.teal, "15 of 23"],
        ["Codex, answer-only", 56.6, C.blue, "5 of 23"],
        ["Codex, CoT", 73.9, C.teal, "17 of 23"]
      ];
      var grp = [];
      var i;
      for (i = 0; i < rows.length; i++) {
        var y = 134 + i * 38;
        var wv = rows[i][1] * sc;
        var bar = S("rect", { x: x0, y: y, width: wv, height: 24, rx: 4, fill: rows[i][2] }, g);
        var lab = TX(g, x0 - 10, y + 17, rows[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "end" });
        var val = TX(g, x0 + wv + 8, y + 17, rows[i][1].toFixed(1) + "%", { "font-size": 12.5, "font-weight": 800, fill: rows[i][2] });
        var cnt = TX(g, 912, y + 17, rows[i][3], { "font-size": 11, fill: C.dim, "text-anchor": "end" });
        grp.push([bar, lab, val, cnt]);
      }
      return {
        update: function (t) {
          var i, o;
          legA.setAttribute("opacity", clamp(t * 3, 0, 1));
          legAt.setAttribute("opacity", clamp(t * 3, 0, 1));
          legB.setAttribute("opacity", clamp(t * 3, 0, 1));
          legBt.setAttribute("opacity", clamp(t * 3, 0, 1));
          for (i = 0; i < grp.length; i++) {
            o = clamp(t * 2.2 - i * 0.18, 0, 1);
            grp[i][0].setAttribute("opacity", o);
            grp[i][1].setAttribute("opacity", o);
            grp[i][2].setAttribute("opacity", o);
            grp[i][3].setAttribute("opacity", o);
          }
          avgL.setAttribute("opacity", clamp(t * 2 - 1.0, 0, 1));
          avgT.setAttribute("opacity", clamp(t * 2 - 1.0, 0, 1));
          maxL.setAttribute("opacity", clamp(t * 2.4 - 1.2, 0, 1));
          maxT.setAttribute("opacity", clamp(t * 2.4 - 1.2, 0, 1));
        }
      };
    });

  /* ================= scene 4 — emergent scaling ================= */
  step(
    "The gains are emergent. At small scales CoT does nothing or hurts; the reasoning curves only lift once models reach the largest sizes - PaLM 540B +12.9 points, davinci-002 +16.6.",
    "Figure 4: CoT delta grows with model scale",
    function (g) {
      var tL = TX(g, 265, 128, "PaLM (8B → 540B parameters)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var tR = TX(g, 705, 128, "OpenAI models (size →)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var axL = S("line", { x1: 100, y1: 340, x2: 440, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      var ayL = S("line", { x1: 100, y1: 340, x2: 100, y2: 160, stroke: C.line, "stroke-width": 1.5 }, g);
      var ayLa = arrow(g, 100, 168, 100, 156, C.dim);
      var axR = S("line", { x1: 540, y1: 340, x2: 880, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      var ayR = S("line", { x1: 540, y1: 340, x2: 540, y2: 160, stroke: C.line, "stroke-width": 1.5 }, g);
      var ayRa = arrow(g, 540, 168, 540, 156, C.dim);
      var accL = TX(g, 108, 152, "accuracy", { "font-size": 11.5, fill: C.dim });
      var accR = TX(g, 548, 152, "accuracy", { "font-size": 11.5, fill: C.dim });
      var poL = S("polyline", { points: "140,300 265,290 400,276", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var pcL = S("polyline", { points: "140,304 265,298 400,212", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var poR = S("polyline", { points: "580,300 705,296 840,288", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var pcR = S("polyline", { points: "580,314 705,304 840,208", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var dotsL = [], dotsR = [], i;
      var lp = [[140, 300, C.blue], [265, 290, C.blue], [400, 276, C.blue], [140, 304, C.teal], [265, 298, C.teal], [400, 212, C.teal]];
      var rp = [[580, 300, C.blue], [705, 296, C.blue], [840, 288, C.blue], [580, 314, C.teal], [705, 304, C.teal], [840, 208, C.teal]];
      for (i = 0; i < 6; i++) dotsL.push(dot(g, lp[i][0], lp[i][1], 4, lp[i][2]));
      for (i = 0; i < 6; i++) dotsR.push(dot(g, rp[i][0], rp[i][1], 4, rp[i][2]));
      var xtL = [], xtR = [];
      var xl = ["8B", "62B", "540B"], xr = ["ada-001", "curie-001", "davinci-002"], xxL = [140, 265, 400], xxR = [580, 705, 840];
      for (i = 0; i < 3; i++) xtL.push(TX(g, xxL[i], 362, xl[i], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
      for (i = 0; i < 3; i++) xtR.push(TX(g, xxR[i], 362, xr[i], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }));
      var gL = TX(g, 400, 196, "+12.9", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var gR = TX(g, 840, 192, "+16.6", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var negL = TX(g, 580, 332, "gain ≈ 0 or negative", { "font-size": 11.5, fill: C.red });
      var note = TX(g, 480, 412, "Emergent prompting: the CoT curve only lifts when the model is big enough to imitate the reasoning chains.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          tL.setAttribute("opacity", clamp(t * 3, 0, 1));
          tR.setAttribute("opacity", clamp(t * 3 - 0.1, 0, 1));
          var i, o;
          var axes = [axL, ayL, ayLa[0], ayLa[1], axR, ayR, ayRa[0], ayRa[1], accL, accR];
          for (i = 0; i < axes.length; i++) axes[i].setAttribute("opacity", clamp(t * 2.6 - 0.2, 0, 1));
          poL.setAttribute("opacity", clamp(t * 2.2 - 0.6, 0, 1));
          poR.setAttribute("opacity", clamp(t * 2.2 - 0.7, 0, 1));
          pcL.setAttribute("opacity", clamp(t * 2.2 - 1.0, 0, 1));
          pcR.setAttribute("opacity", clamp(t * 2.2 - 1.1, 0, 1));
          for (i = 0; i < 6; i++) {
            dotsL[i].setAttribute("opacity", clamp(t * 2.2 - 0.7 - (i % 3) * 0.25, 0, 1));
            dotsR[i].setAttribute("opacity", clamp(t * 2.2 - 0.8 - (i % 3) * 0.25, 0, 1));
          }
          for (i = 0; i < 3; i++) {
            xtL[i].setAttribute("opacity", clamp(t * 2.4 - 0.5, 0, 1));
            xtR[i].setAttribute("opacity", clamp(t * 2.4 - 0.6, 0, 1));
          }
          gL.setAttribute("opacity", clamp(t * 2.6 - 1.5, 0, 1));
          gR.setAttribute("opacity", clamp(t * 2.6 - 1.6, 0, 1));
          negL.setAttribute("opacity", clamp(t * 2.8 - 1.7, 0, 1));
          note.setAttribute("opacity", clamp(t * 3 - 1.9, 0, 1));
        }
      };
    });

  /* ================= scene 5 — emergent tasks vs counterexample ================= */
  step(
    "Which tasks unlock? Multi-Step Arithmetic, Tracking Shuffled Objects and Web of Lies sit near chance answer-only and rise with CoT. Causal Judgement is the counterexample: 57.8% answer-only, no CoT gain.",
    "Figure 5: emergent tasks vs a counterexample",
    function (g) {
      function card(x, y, title, stat, sub, stroke, sparkCol, rising) {
        var r = S("rect", { x: x, y: y, width: 400, height: 122, rx: 10, fill: "none", stroke: stroke, "stroke-width": 2 }, g);
        var t1 = TX(g, x + 16, y + 28, title, { "font-size": 14.5, "font-weight": 800, fill: C.ink });
        var t2 = TX(g, x + 16, y + 54, stat, { "font-size": 13, fill: C.sub });
        var t3 = TX(g, x + 16, y + 76, sub, { "font-size": 12, fill: C.dim });
        var pts = rising
          ? (x + 250) + "," + (y + 92) + " " + (x + 300) + "," + (y + 90) + " " + (x + 340) + "," + (y + 84) + " " + (x + 380) + "," + (y + 58)
          : (x + 250) + "," + (y + 78) + " " + (x + 300) + "," + (y + 77) + " " + (x + 340) + "," + (y + 78) + " " + (x + 380) + "," + (y + 77);
        var sp = S("polyline", { points: pts, fill: "none", stroke: sparkCol, "stroke-width": 2.5 }, g);
        var base = S("line", { x1: x + 250, y1: y + 100, x2: x + 380, y2: y + 100, stroke: C.line, "stroke-width": 1 }, g);
        return [r, t1, t2, t3, sp, base];
      }
      var c1 = card(70, 108, "Multi-Step Arithmetic", "+46.4 pts with CoT (Codex)", "Ao flat near chance → CoT rises", C.teal, C.teal, true);
      var c2 = card(490, 108, "Tracking Shuffled Objects", "+60.4 pts - the largest CoT gain", "Ao flat near chance → CoT rises", C.teal, C.teal, true);
      var c3 = card(70, 252, "Web of Lies", "flat answer-only → CoT unlocks", "emergent across all three families", C.teal, C.teal, true);
      var c4 = card(490, 252, "Causal Judgement", "57.8% answer-only, no CoT gain", "random 50% · max human 100%", C.red, C.dim, false);
      var note = TX(g, 480, 418, "Ruin Names and Snarks defeat CoT too: sarcasm and presuppositions need world knowledge, not step-by-step chains.", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var all = [c1, c2, c3, c4];
      return {
        update: function (t) {
          var i, j;
          for (i = 0; i < 4; i++) {
            var o = clamp(t * 2.4 - i * 0.3, 0, 1);
            for (j = 0; j < all[i].length; j++) all[i][j].setAttribute("opacity", o);
          }
          note.setAttribute("opacity", clamp(t * 2.6 - 1.6, 0, 1));
        }
      };
    });

  /* ================= scene 6 — headline ================= */
  step(
    "Headline: Codex + CoT reaches 73.9%, beating average human raters on 17 of 23 tasks - yet best humans (94.4%) keep a 20+ point lead. Hard reasoning is closer, not closed.",
    "headline: 73.9% with CoT, 17 of 23 above average humans",
    function (g) {
      var big = TX(g, 480, 210, "0.0%", { "font-size": 66, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var sub = TX(g, 480, 248, "code-davinci-002 with CoT on BBH-all (23 tasks)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var s1 = TX(g, 250, 320, "17 of 23", { "font-size": 32, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var s1b = TX(g, 250, 350, "tasks above average human raters (67.7%)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var s2 = TX(g, 710, 320, "94.4%", { "font-size": 32, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var s2b = TX(g, 710, 350, "best human rater - still 20+ points ahead", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var div = S("line", { x1: 480, y1: 286, x2: 480, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
      var note = TX(g, 480, 416, "Answer-only Codex: 56.6% and 5 of 23 - the reasoning chains are what close most of the gap.", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.6, 0, 1));
          big.textContent = (73.9 * e).toFixed(1) + "%";
          big.setAttribute("opacity", clamp(t * 3, 0, 1));
          sub.setAttribute("opacity", clamp(t * 2.6 - 0.3, 0, 1));
          s1.setAttribute("opacity", clamp(t * 2.4 - 0.8, 0, 1));
          s1b.setAttribute("opacity", clamp(t * 2.4 - 0.9, 0, 1));
          s2.setAttribute("opacity", clamp(t * 2.4 - 1.1, 0, 1));
          s2b.setAttribute("opacity", clamp(t * 2.4 - 1.2, 0, 1));
          div.setAttribute("opacity", clamp(t * 2.4 - 0.8, 0, 1));
          note.setAttribute("opacity", clamp(t * 2.6 - 1.6, 0, 1));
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
    TX(svg, 40, 54, "BIG-BENCH HARD: THE 23 TASKS MODELS COULD NOT SOLVE", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Suzgun et al. (ACL Findings 2023): 23 hard tasks + hand-written CoT; Codex CoT 73.9% vs 94.4% human", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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