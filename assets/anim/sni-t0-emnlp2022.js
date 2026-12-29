/* Attention-based LSTM for Aspect-level Sentiment Classification (EMNLP 2016)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sni-t0-emnlp2022.js"></script>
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

  /* ---------- scene 1: the question + a task card ---------- */
  step("The question: can one model do tasks it never trained on?",
    "a task card = definition + examples; no training instance of the test task is ever shown",
    function (g) {
      TX(g, 60, 130, "TASK CARD  (everything the model knows about a task)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var card = S("rect", { x: 60, y: 142, width: 400, height: 250, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var d1 = TX(g, 78, 172, "DEFINITION:  output 'Yes' if the utterance is", { "font-size": 12.5, fill: C.ink, "font-family": "monospace" });
      var d2 = TX(g, 78, 190, "small-talk, otherwise 'No'.", { "font-size": 12.5, fill: C.ink, "font-family": "monospace" });
      var e1 = TX(g, 78, 224, "+ 'That's fantastic, I'm glad we came...'", { "font-size": 12, fill: C.teal, "font-family": "monospace" });
      var e2 = TX(g, 78, 242, "     context: camp trip chat   ->   Yes", { "font-size": 12, fill: C.teal, "font-family": "monospace" });
      var e3 = TX(g, 78, 272, "- 'My item is food too.'  (no side talk)", { "font-size": 12, fill: C.red, "font-family": "monospace" });
      var e4 = TX(g, 78, 290, "     just the negotiation   ->   No", { "font-size": 12, fill: C.red, "font-family": "monospace" });
      var e5 = TX(g, 78, 324, "avg 2.8 positive + 2.4 negative demos,", { "font-size": 11.5, fill: C.dim });
      var e6 = TX(g, 78, 342, "each with an explanation (Fig. 1)", { "font-size": 11.5, fill: C.dim });
      var cardN = TX(g, 78, 374, "small-talk detection - adopted from Chawla et al. 2021", { "font-size": 11, fill: C.dim, opacity: 0 });
      var arrow = S("line", { x1: 480, y1: 267, x2: 540, y2: 267, stroke: C.sub, "stroke-width": 2 }, g);
      var ah = S("line", { x1: 528, y1: 261, x2: 540, y2: 267, stroke: C.sub, "stroke-width": 2 }, g);
      var ah2 = S("line", { x1: 528, y1: 273, x2: 540, y2: 267, stroke: C.sub, "stroke-width": 2 }, g);
      var mBox = S("rect", { x: 550, y: 237, width: 170, height: 60, rx: 10, fill: "#141b23", stroke: C.teal }, g);
      var mT1 = TX(g, 570, 262, "Tk-INSTRUCT", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var mT2 = TX(g, 570, 282, "T5-11B, one shared model", { "font-size": 11, fill: C.sub });
      var iBox = S("rect", { x: 550, y: 320, width: 340, height: 72, rx: 10, fill: "#141b23", stroke: C.orange }, g);
      var iT1 = TX(g, 566, 344, "NEW instance (task never trained on):", { "font-size": 11.5, fill: C.orange, "font-weight": 700 });
      var iT2 = TX(g, 566, 364, "'I'm excited to spend time with everyone", { "font-size": 11.5, fill: C.ink, "font-family": "monospace" });
      var iT3 = TX(g, 566, 380, "from camp!...'   ->  Yes ?", { "font-size": 11.5, fill: C.ink, "font-family": "monospace" });
      var stats = TX(g, 60, 448, "the benchmark: 1,616 tasks  ·  76 task types  ·  55 languages  ·  definitions avg 56.6 words", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var bet = TX(g, 60, 474, "score 62.0 ROUGE-L means: it actually read the card", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        card.setAttribute("opacity", clamp((t - 0.02) * 3, 0, 1));
        d1.setAttribute("opacity", clamp((t - 0.08) * 3, 0, 1));
        d2.setAttribute("opacity", clamp((t - 0.12) * 3, 0, 1));
        e1.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        e2.setAttribute("opacity", clamp((t - 0.24) * 3, 0, 1));
        e3.setAttribute("opacity", clamp((t - 0.32) * 3, 0, 1));
        e4.setAttribute("opacity", clamp((t - 0.36) * 3, 0, 1));
        e5.setAttribute("opacity", clamp((t - 0.42) * 3, 0, 1));
        e6.setAttribute("opacity", clamp((t - 0.46) * 3, 0, 1));
        cardN.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        arrow.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        ah.setAttribute("opacity", clamp((t - 0.57) * 3, 0, 1));
        ah2.setAttribute("opacity", clamp((t - 0.57) * 3, 0, 1));
        mBox.setAttribute("opacity", clamp((t - 0.58) * 3, 0, 1));
        mT1.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        mT2.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        iBox.setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1));
        iT1.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        iT2.setAttribute("opacity", clamp((t - 0.74) * 3, 0, 1));
        iT3.setAttribute("opacity", clamp((t - 0.78) * 3, 0, 1));
        stats.setAttribute("opacity", clamp((t - 0.85) * 3, 0, 1));
        bet.setAttribute("opacity", clamp((t - 0.9) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: dataset scale ---------- */
  step("Supervision at scale: 26x the tasks of the closest predecessor",
    "Table 1: number of tasks per instruction dataset",
    function (g) {
      TX(g, 60, 130, "# tasks in the dataset", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var rows = [["SUP-NATINST", 1616, C.teal], ["CROSSFIT", 269, C.blue], ["PROMPTSOURCE", 176, C.blue],
                  ["FLAN", 62, C.blue], ["NATURALINSTRUCTIONS", 61, C.blue]];
      var maxV = 1616, bx = 260, sc = 460 / maxV;
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 150 + i * 40;
        labs.push(TX(g, 60, y + 14, rows[i][0], { "font-size": 12.5, fill: i === 0 ? C.teal : C.sub, "font-weight": i === 0 ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: bx, y: y, width: 0, height: 20, rx: 4, fill: rows[i][2], opacity: 0 }, g));
        vals.push(TX(g, bx + rows[i][1] * sc + 8, y + 15, String(rows[i][1]), { "font-size": 12.5, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, 60, 372, "and the definitions are richer: 56.6 words avg vs 134.4 (NatInst, 61 tasks), 24.8 (PromptSource), 8.2 (FLAN)", { "font-size": 12, fill: C.dim, opacity: 0 });
      var chips = ["5M instances total", "3,106 avg instances per task", "76 task types", "576 non-English tasks"];
      var chEls = [];
      var cx = 60;
      for (var j = 0; j < chips.length; j++) {
        var w = chips[j].length * 7.4 + 24;
        var r = S("rect", { x: cx, y: 402, width: w, height: 30, rx: 15, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
        var tx2 = TX(g, cx + 12, 422, chips[j], { "font-size": 12, fill: C.sub, opacity: 0 });
        chEls.push(r, tx2);
        cx += w + 14;
      }
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var p = clamp((t - 0.05 - i * 0.08) * 2.5, 0, 1);
          labs[i].setAttribute("opacity", p);
          bars[i].setAttribute("opacity", clamp(p * 2, 0, 1));
          bars[i].setAttribute("width", Math.max(0, rows[i][1] * sc * p));
          vals[i].setAttribute("opacity", clamp((p - 0.7) * 3, 0, 1));
        }
        note.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        for (var k = 0; k < chEls.length; k++) {
          chEls[k].setAttribute("opacity", clamp((t - 0.65 - (k >> 1) * 0.05) * 3, 0, 1));
        }
      } };
    });

  /* ---------- scene 3: the recipe ---------- */
  step("One T5, one loss: meta-train the card-following skill",
    "Section 4-5: input format and the held-out-task split",
    function (g) {
      TX(g, 60, 132, "input (one text-to-text sequence)", { "font-size": 12, fill: C.sub, "font-weight": 700 });
      var segs = [["DEFINITION", 130, C.teal], ["POS x2", 84, C.blue], ["INPUT x", 96, C.orange]];
      var sx = 60;
      var segR = [], segT = [];
      for (var i = 0; i < segs.length; i++) {
        segR.push(S("rect", { x: sx, y: 144, width: segs[i][1], height: 34, rx: 6, fill: "#141b23", stroke: segs[i][2], opacity: 0 }, g));
        segT.push(TX(g, sx + 10, 166, segs[i][0], { "font-size": 12.5, fill: segs[i][2], "font-family": "monospace", opacity: 0 }));
        sx += segs[i][1] + 8;
      }
      var arr = S("line", { x1: 390, y1: 161, x2: 440, y2: 161, stroke: C.sub, "stroke-width": 2 }, g);
      var arrh = S("line", { x1: 430, y1: 155, x2: 440, y2: 161, stroke: C.sub, "stroke-width": 2 }, g);
      var box = S("rect", { x: 450, y: 140, width: 180, height: 42, rx: 8, fill: "#141b23", stroke: C.teal }, g);
      var boxT = TX(g, 466, 166, "T5-11B  (shared)", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      var out = TX(g, 660, 166, "->  gold output y", { "font-size": 13, fill: C.ink, "font-family": "monospace" });
      var loss = TX(g, 60, 212, "loss = token-level cross-entropy over ALL training tasks - no per-task heads, no retrieval", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var sp1 = S("rect", { x: 60, y: 236, width: 300, height: 56, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var sp1a = TX(g, 78, 260, "TRAIN:  1,462 tasks", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      var sp1b = TX(g, 78, 280, "meta-training split", { "font-size": 11, fill: C.dim });
      var sp2 = S("rect", { x: 380, y: 236, width: 300, height: 56, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var sp2a = TX(g, 398, 260, "TEST:  154 held-out tasks", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
      var sp2b = TX(g, 398, 280, "12 categories - never seen in training", { "font-size": 11, fill: C.dim });
      var rc = S("rect", { x: 60, y: 312, width: 620, height: 118, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var rcT = TX(g, 78, 338, "recipe", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      var rcL = [
        "1,000 steps  ·  batches of 1,024 examples  ·  constant lr 1e-5",
        "Google V3-256 TPU pod  ·  ~4 hours per run",
        "test budget: max 100 instances per task  ->  15,310 test instances",
        "multilingual variant mTk-INSTRUCT starts from mT5"
      ];
      var rcEls = [];
      for (var j = 0; j < rcL.length; j++) {
        rcEls.push(TX(g, 78, 362 + j * 18, rcL[j], { "font-size": 11.5, fill: C.sub, opacity: 0 }));
      }
      var msg = TX(g, 60, 462, "diversity of TRAINING TASKS is the supervision - not task labels", { "font-size": 13, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          segR[i].setAttribute("opacity", clamp((t - 0.04 - i * 0.06) * 3, 0, 1));
          segT[i].setAttribute("opacity", clamp((t - 0.06 - i * 0.06) * 3, 0, 1));
        }
        arr.setAttribute("opacity", clamp((t - 0.14) * 3, 0, 1));
        arrh.setAttribute("opacity", clamp((t - 0.14) * 3, 0, 1));
        box.setAttribute("opacity", clamp((t - 0.18) * 3, 0, 1));
        boxT.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        out.setAttribute("opacity", clamp((t - 0.24) * 3, 0, 1));
        loss.setAttribute("opacity", clamp((t - 0.32) * 3, 0, 1));
        sp1.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        sp1a.setAttribute("opacity", clamp((t - 0.42) * 3, 0, 1));
        sp1b.setAttribute("opacity", clamp((t - 0.44) * 3, 0, 1));
        sp2.setAttribute("opacity", clamp((t - 0.48) * 3, 0, 1));
        sp2a.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        sp2b.setAttribute("opacity", clamp((t - 0.52) * 3, 0, 1));
        rc.setAttribute("opacity", clamp((t - 0.58) * 3, 0, 1));
        rcT.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        for (var j = 0; j < rcEls.length; j++) {
          rcEls[j].setAttribute("opacity", clamp((t - 0.64 - j * 0.05) * 3, 0, 1));
        }
        msg.setAttribute("opacity", clamp((t - 0.88) * 3, 0, 1));
      } };
    });

  /* ---------- scene 4: encoding ablation ---------- */
  step("What belongs in the card? The definition does the heavy lifting",
    "Table 4 (diagonal): train and test with the same encoding, T5-3B, ROUGE-L",
    function (g) {
      TX(g, 60, 130, "instruction encodings, trained = tested", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var rows = [["Task ID", 21.2, C.dim], ["Definition", 45.0, C.blue], ["Pos (1)", 43.9, C.dim],
                  ["Def + Pos (1)", 52.4, C.blue], ["Pos (2)", 49.3, C.dim], ["Def + Pos (2)", 54.3, C.teal],
                  ["Def + Pos (2) + Neg (2)", 54.3, C.blue], ["Def + Pos (2) + Neg (2) + Expl", 52.6, C.red],
                  ["Def + Pos (4)", 53.5, C.blue]];
      var bx = 330, sc = 5.4;
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 146 + i * 27;
        var isBest = rows[i][0] === "Def + Pos (2)";
        labs.push(TX(g, 60, y + 13, rows[i][0], { "font-size": 11.5, fill: isBest ? C.teal : C.sub, "font-weight": isBest ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: bx, y: y, width: 0, height: 17, rx: 4, fill: rows[i][2], opacity: 0 }, g));
        vals.push(TX(g, bx + rows[i][1] * sc + 8, y + 13, rows[i][1].toFixed(1), { "font-size": 11.5, fill: C.ink, opacity: 0 }));
      }
      var n1 = TX(g, 60, 412, "definition alone: 45.0 vs 43.9 for one example - the written task is the signal", { "font-size": 12, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 434, "negatives: no change (54.3 = 54.3)   ·   explanations: hurt (52.6)   ·   4 examples: negligible", { "font-size": 12, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 60, 460, "off-diagonal cells stay high too: the model follows encodings it was NOT trained on", { "font-size": 12, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var p = clamp((t - 0.04 - i * 0.06) * 2.5, 0, 1);
          labs[i].setAttribute("opacity", p);
          bars[i].setAttribute("opacity", clamp(p * 2, 0, 1));
          bars[i].setAttribute("width", Math.max(0, rows[i][1] * sc * p));
          vals[i].setAttribute("opacity", clamp((p - 0.7) * 3, 0, 1));
        }
        n1.setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1));
        n2.setAttribute("opacity", clamp((t - 0.76) * 3, 0, 1));
        n3.setAttribute("opacity", clamp((t - 0.84) * 3, 0, 1));
      } };
    });

  /* ---------- scene 5: scaling ---------- */
  step("Scaling: more tasks and bigger models pay off; more instances do not",
    "Figure 5 (Section 7.1): ROUGE-L vs training tasks, instances per task, model size",
    function (g) {
      var panels = [
        { x: 60, t: "tasks: 6 -> 757", sub: "log-linear", v: [43.7, 45.6, 48.4, 51.2, 52.9, 54.3], col: C.teal,
          xs: ["6", "", "128", "", "", "757"] },
        { x: 370, t: "instances per task", sub: "saturates at 64", v: [48.5, 50.7, 54.7, 53.7, 53.2, 53.7], col: C.orange,
          xs: ["8", "", "64", "", "", "600+"] },
        { x: 680, t: "parameters: 77M -> 11B", sub: "keeps climbing", v: [40.1, 42.1, 48.0, 54.3, 62.0], col: C.teal,
          xs: ["77M", "", "770M", "3B", "11B"] }
      ];
      var titles = [], subs = [], lines = [], dots = [], vlabels = [];
      var all = [];
      for (var p = 0; p < panels.length; p++) {
        var P = panels[p];
        var py = function (v) { return 320 - (v - 38) * 6.0; };
        var n = P.v.length;
        var x0 = P.x + 30, dx = 200 / (n - 1);
        titles.push(TX(g, P.x, 132, P.t, { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 }));
        subs.push(TX(g, P.x, 152, P.sub, { "font-size": 11.5, fill: P.col, opacity: 0 }));
        var pts = [];
        for (var i = 0; i < n; i++) {
          var cx = x0 + i * dx, cy = py(P.v[i]);
          pts.push([cx, cy]);
          dots.push(S("circle", { cx: cx, cy: cy, r: 3.4, fill: P.col, opacity: 0 }, g));
          if (i === 0 || i === n - 1) {
            vlabels.push(TX(g, cx - 12, cy - 9, P.v[i].toFixed(1), { "font-size": 10.5, fill: C.sub, opacity: 0 }));
          }
          if (P.xs[i]) {
            vlabels.push(TX(g, cx - 10, 338, P.xs[i], { "font-size": 10, fill: C.dim, opacity: 0 }));
          }
        }
        var d = "M " + pts.map(function (q) { return q[0] + " " + q[1]; }).join(" L ");
        lines.push(S("path", { d: d, fill: "none", stroke: P.col, "stroke-width": 2, opacity: 0 }, g));
        all.push({ p: p, n: n });
      }
      var msg = TX(g, 60, 380, "diversity can buy size: T5-large on 757 tasks (48.0) ~= T5-3B on 128 tasks (48.4)", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      var msg2 = TX(g, 60, 404, "so: gather MORE TASKS - extra copies of the same task are wasted compute", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      return { update: function (t) {
        for (var k = 0; k < panels.length; k++) {
          var base = 0.05 + k * 0.12;
          titles[k].setAttribute("opacity", clamp((t - base) * 3, 0, 1));
          subs[k].setAttribute("opacity", clamp((t - base + 0.03) * 3, 0, 1));
          var lp = clamp((t - base - 0.06) * 1.6, 0, 1);
          lines[k].setAttribute("opacity", 1);
          lines[k].setAttribute("stroke-dasharray", "600");
          lines[k].setAttribute("stroke-dashoffset", String(600 * (1 - lp)));
        }
        for (var j = 0; j < dots.length; j++) {
          dots[j].setAttribute("opacity", clamp((t - 0.14 - j * 0.015) * 3, 0, 1));
        }
        for (var m = 0; m < vlabels.length; m++) {
          vlabels[m].setAttribute("opacity", clamp((t - 0.5 - m * 0.01) * 3, 0, 1));
        }
        msg.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        msg2.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
    });

  /* ---------- scene 6: headline results ---------- */
  step("Headline: an 11B model beats 175B on tasks it never saw",
    "Table 3: ROUGE-L on the 119 unseen English tasks",
    function (g) {
      TX(g, 60, 130, "unseen English tasks - ROUGE-L", { "font-size": 13, fill: C.sub, "font-weight": 700 });
      var rows = [["Copying Instance Input", 14.2, C.dim], ["Copying Demo Output", 28.5, C.dim],
                  ["T5-LM (11B)", 30.2, C.dim], ["T0 (11B)", 32.3, C.dim],
                  ["GPT-3 (175B)", 45.0, C.blue], ["InstructGPT (175B)", 52.1, C.blue],
                  ["Tk-INSTRUCT (11B)", 62.0, C.teal], ["Supervised (upper-bound est.)", 74.3, C.sub]];
      var bx = 300, sc = 430 / 75;
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 144 + i * 29;
        var hot = rows[i][0].indexOf("Tk-INSTRUCT") >= 0;
        labs.push(TX(g, 60, y + 14, rows[i][0], { "font-size": 12, fill: hot ? C.teal : C.sub, "font-weight": hot ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: bx, y: y, width: 0, height: 18, rx: 4, fill: rows[i][2], opacity: 0 }, g));
        vals.push(TX(g, bx + rows[i][1] * sc + 8, y + 14, rows[i][1].toFixed(1), { "font-size": 12, fill: hot ? C.teal : C.ink, "font-weight": hot ? 700 : 400, opacity: 0 }));
      }
      var h1 = TX(g, 60, 400, "+9.9 ROUGE-L over InstructGPT at 1/16th the parameters  ·  cross-lingual: mTk-INSTRUCT 66.1 vs 52.8", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      var h2 = TX(g, 60, 426, "human eval: predictions rated at least as good as the gold outputs on 77% of instances", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      var h3 = TX(g, 60, 452, "crowd judgments track ROUGE-L at Pearson 0.998", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var p = clamp((t - 0.04 - i * 0.07) * 2.5, 0, 1);
          labs[i].setAttribute("opacity", p);
          bars[i].setAttribute("opacity", clamp(p * 2, 0, 1));
          bars[i].setAttribute("width", Math.max(0, rows[i][1] * sc * p));
          vals[i].setAttribute("opacity", clamp((p - 0.7) * 3, 0, 1));
        }
        h1.setAttribute("opacity", clamp((t - 0.66) * 3, 0, 1));
        h2.setAttribute("opacity", clamp((t - 0.74) * 3, 0, 1));
        h3.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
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
TX(svg, 40, 54, "Super-NaturalInstructions: 1,616 Tasks, One Model", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. - EMNLP 2022 - meta-train an 11B T5 to follow instructions for tasks it never saw", { "font-size": 16, fill: C.sub });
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
