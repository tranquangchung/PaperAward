/* agentic-memory-acl2026 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/agentic-memory-acl2026.js"></script>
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
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }
  function mono(str) { return { "font-family": "ui-monospace,SFMono-Regular,Menlo,monospace", fill: C.ink }; }

  /* ================================================================
   * Scene 1 — pipelines vs unified policy
   * ============================================================== */
  step(
    "Old systems bolt memory on as fixed pipelines: a trigger rule writes LTM, or a separate untrained module manages it. AgeMem makes memory ops part of one trained policy.",
    "Memory ops move from fixed pipelines into ONE trained policy (AgeMem).",
    function (g) {
      head(g, "Three ways to bolt on memory");
      var col = function (x, w, color, name, note) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 176, width: w, height: 290, rx: 12, fill: "#12161d", stroke: color, "stroke-width": color === C.teal ? 2 : 1 }, grp);
        TX(grp, x + w / 2, 206, name, { x: x + w / 2, fill: color, "font-size": 16.5, "font-weight": 700, "text-anchor": "middle" });
        TX(grp, x + w / 2, 448, note, { x: x + w / 2, "font-size": 13, "text-anchor": "middle" });
        return grp;
      };

      /* col 1 — trigger-based */
      var c1 = col(50, 270, C.grey, "Trigger-based", "LangMem, Mem0 — rules, untrained");
      S("rect", { x: 115, y: 236, width: 140, height: 46, rx: 8, fill: "#151b23", stroke: C.line }, c1);
      TX(c1, 185, 264, "agent", { x: 185, "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      S("rect", { x: 115, y: 316, width: 140, height: 40, rx: 8, fill: "#151b23", stroke: C.blue }, c1);
      TX(c1, 185, 341, "STM (fixed)", { x: 185, "text-anchor": "middle", fill: C.blue, "font-size": 14 });
      S("rect", { x: 115, y: 386, width: 140, height: 40, rx: 8, fill: "#151b23", stroke: C.purple }, c1);
      TX(c1, 185, 411, "LTM store", { x: 185, "text-anchor": "middle", fill: C.purple, "font-size": 14 });
      S("line", { x1: 185, y1: 282, x2: 185, y2: 316, stroke: C.dim, "stroke-width": 2 }, c1);
      S("line", { x1: 165, y1: 356, x2: 165, y2: 386, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "4 4" }, c1);
      TX(c1, 176, 375, "trigger rule", { "font-size": 12.5, fill: C.dim });

      /* col 2 — separate manager */
      var c2 = col(350, 260, C.grey, "Separate manager", "A-Mem — own module, untrained");
      S("rect", { x: 415, y: 236, width: 130, height: 46, rx: 8, fill: "#151b23", stroke: C.line }, c2);
      TX(c2, 480, 264, "agent", { x: 480, "text-anchor": "middle", fill: C.ink, "font-size": 15 });
      S("rect", { x: 415, y: 330, width: 130, height: 80, rx: 8, fill: "#151b23", stroke: C.orange }, c2);
      TX(c2, 480, 364, "memory", { x: 480, "text-anchor": "middle", fill: C.orange, "font-size": 14 });
      TX(c2, 480, 384, "module", { x: 480, "text-anchor": "middle", fill: C.orange, "font-size": 14 });
      S("line", { x1: 465, y1: 282, x2: 465, y2: 330, stroke: C.dim, "stroke-width": 2 }, c2);
      S("line", { x1: 495, y1: 330, x2: 495, y2: 282, stroke: C.dim, "stroke-width": 2 }, c2);
      TX(c2, 480, 314, "API calls", { x: 480, "font-size": 12.5, "text-anchor": "middle", fill: C.dim });

      /* col 3 — AgeMem unified */
      var c3 = col(640, 270, C.teal, "AgeMem — unified", "one policy, trained by RL (ours)");
      S("rect", { x: 690, y: 240, width: 170, height: 64, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, c3);
      TX(c3, 775, 266, "agent + policy", { x: 775, "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      TX(c3, 775, 290, "πθ picks memory ops", { x: 775, "text-anchor": "middle", fill: C.ink, "font-size": 13.5 });
      S("path", { d: "M 690 272 C 650 272 650 366 690 366", fill: "none", stroke: C.teal, "stroke-width": 2 }, c3);
      S("rect", { x: 690, y: 334, width: 170, height: 58, rx: 10, fill: "#151b23", stroke: C.purple }, c3);
      TX(c3, 775, 358, "LTM + STM tools", { x: 775, "text-anchor": "middle", fill: C.purple, "font-size": 14, "font-weight": 700 });
      TX(c3, 775, 380, "6 calls, one action space", { x: 775, "text-anchor": "middle", fill: C.sub, "font-size": 12.5 });
      var badge = S("g", { opacity: 0 }, c3);
      S("rect", { x: 700, y: 138, width: 150, height: 26, rx: 13, fill: C.teal }, badge);
      TX(badge, 775, 156, "LEARNED, not wired", { x: 775, "text-anchor": "middle", fill: "#04211a", "font-size": 12.5, "font-weight": 800 });

      var cols = [c1, c2, c3];
      return { update: function (t) {
        for (var i = 0; i < 3; i++) cols[i].setAttribute("opacity", win(t, 0.05 + i * 0.18, 0.25 + i * 0.18));
        badge.setAttribute("opacity", win(t, 0.6, 0.75));
      } };
    }
  );

  /* ================================================================
   * Scene 2 — state, policy, six tools
   * ============================================================== */
  step(
    "State is (context, long-term store, task spec). The policy either emits text or one of six tool calls: three edit the LTM, three manage the context window.",
    "LTM tools write the durable store · STM tools shape the context window.",
    function (g) {
      head(g, "One state, one policy, six memory tools");

      /* state */
      var st = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 216, width: 210, height: 116, rx: 12, fill: "#151b23", stroke: C.line }, st);
      TX(st, 155, 250, "st = (Ct, Mt, T)", { x: 155, "text-anchor": "middle", fill: C.ink, "font-size": 19, "font-weight": 700, "font-family": "ui-monospace,Menlo,monospace" });
      TX(st, 155, 280, "context · store · task", { x: 155, "text-anchor": "middle", "font-size": 13.5 });
      TX(st, 155, 306, "T holds query q, info Iq", { x: 155, "text-anchor": "middle", "font-size": 13.5 });

      /* policy */
      var pol = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 232, width: 170, height: 84, rx: 12, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, pol);
      TX(pol, 465, 268, "policy πθ", { x: 465, "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": 800 });
      TX(pol, 465, 296, "text or tool call", { x: 465, "text-anchor": "middle", "font-size": 13.5 });
      var ln1 = S("line", { x1: 260, y1: 274, x2: 260, y2: 274, stroke: C.dim, "stroke-width": 2 }, g);

      /* tool chips */
      function chip(x, y, label, color) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: 104, height: 36, rx: 18, fill: "#151b23", stroke: color, "stroke-width": 1.5 }, grp);
        TX(grp, x + 52, y + 24, label, { x: x + 52, "text-anchor": "middle", fill: color, "font-size": 14.5, "font-weight": 700 });
        return grp;
      }
      var ltm = ["Add", "Update", "Delete"], stm = ["Retrieve", "Summarize", "Filter"];
      var chipsL = [], chipsS = [];
      for (var i = 0; i < 3; i++) {
        chipsL.push(chip(344 + i * 116, 164, ltm[i], C.purple));
        chipsS.push(chip(344 + i * 116, 350, stm[i], C.blue));
      }
      var lnT = [], lnB = [];
      for (var j = 0; j < 3; j++) {
        lnT.push(S("line", { x1: 440 + j * 30, y1: 232, x2: 440 + j * 30, y2: 232, stroke: C.purple, "stroke-width": 2 }, g));
        lnB.push(S("line", { x1: 440 + j * 30, y1: 316, x2: 440 + j * 30, y2: 316, stroke: C.blue, "stroke-width": 2 }, g));
      }

      /* stores */
      var mBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 760, y: 168, width: 150, height: 60, rx: 10, fill: "#151b23", stroke: C.purple, "stroke-width": 1.5 }, mBox);
      TX(mBox, 835, 194, "LTM  Mt", { x: 835, "text-anchor": "middle", fill: C.purple, "font-size": 16, "font-weight": 700 });
      TX(mBox, 835, 216, "durable across task", { x: 835, "text-anchor": "middle", "font-size": 12.5 });
      var cBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 760, y: 322, width: 150, height: 60, rx: 10, fill: "#151b23", stroke: C.blue, "stroke-width": 1.5 }, cBox);
      TX(cBox, 835, 348, "STM  Ct", { x: 835, "text-anchor": "middle", fill: C.blue, "font-size": 16, "font-weight": 700 });
      TX(cBox, 835, 370, "active context", { x: 835, "text-anchor": "middle", "font-size": 12.5 });
      var lnM = S("line", { x1: 692, y1: 186, x2: 692, y2: 186, stroke: C.purple, "stroke-width": 2 }, g);
      var lnC = S("line", { x1: 692, y1: 352, x2: 692, y2: 352, stroke: C.blue, "stroke-width": 2 }, g);
      var labL = S("g", { opacity: 0 }, g);
      TX(labL, 330, 187, "LTM tools", { "text-anchor": "end", fill: C.purple, "font-size": 13.5 });
      var labS = S("g", { opacity: 0 }, g);
      TX(labS, 330, 373, "STM tools", { "text-anchor": "end", fill: C.blue, "font-size": 13.5 });

      return { update: function (t) {
        var w0 = win(t, 0.03, 0.16); st.setAttribute("opacity", w0);
        var w1 = win(t, 0.12, 0.26); pol.setAttribute("opacity", w1);
        ln1.setAttribute("x2", lerp(260, 380, w1));
        var wl = win(t, 0.24, 0.4), ws = win(t, 0.3, 0.46);
        labL.setAttribute("opacity", wl); labS.setAttribute("opacity", ws);
        for (var i = 0; i < 3; i++) {
          var wi = win(t, 0.26 + i * 0.05, 0.36 + i * 0.05);
          chipsL[i].setAttribute("opacity", wi);
          lnT[i].setAttribute("y2", lerp(232, 200, wi));
          var ws2 = win(t, 0.34 + i * 0.05, 0.44 + i * 0.05);
          chipsS[i].setAttribute("opacity", ws2);
          lnB[i].setAttribute("y2", lerp(316, 350, ws2));
        }
        var wm = win(t, 0.5, 0.64); mBox.setAttribute("opacity", wm);
        lnM.setAttribute("x2", lerp(692, 760, wm));
        var wc = win(t, 0.56, 0.7); cBox.setAttribute("opacity", wc);
        lnC.setAttribute("x2", lerp(692, 760, wc));
      } };
    }
  );

  /* ================================================================
   * Scene 3 — three-stage curriculum
   * ============================================================== */
  step(
    "Stage 1 stores salient facts; the context is then reset and distractors injected, so stage 2 forces Retrieve / Summarize / Filter; stage 3 solves the real query. The LTM persists across all three.",
    "Curriculum: learn to store → learn to filter noise → solve the full task.",
    function (g) {
      head(g, "Three-stage progressive rollout");
      function card(x, w, color, name) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 176, width: w, height: 240, rx: 12, fill: "#12161d", stroke: color, "stroke-width": 1.5 }, grp);
        TX(grp, x + w / 2, 206, name, { x: x + w / 2, "text-anchor": "middle", fill: color, "font-size": 16.5, "font-weight": 700 });
        return grp;
      }
      /* stage 1 */
      var s1 = card(40, 260, C.purple, "1 · STORE");
      var facts = [];
      for (var i = 0; i < 4; i++) facts.push(S("rect", { x: 76 + i * 34, y: 236, width: 26, height: 18, rx: 4, fill: C.grey }, s1));
      TX(s1, 170, 284, "Add / Update / Delete", { x: 170, "text-anchor": "middle", fill: C.purple, "font-size": 13.5, "font-weight": 700 });
      S("rect", { x: 90, y: 306, width: 160, height: 44, rx: 8, fill: "#151b23", stroke: C.purple }, s1);
      TX(s1, 170, 333, "LTM Mt fills up", { x: 170, "text-anchor": "middle", fill: C.ink, "font-size": 13.5 });
      TX(s1, 170, 378, "facts from Iq, no reward yet", { x: 170, "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
      /* stage 2 */
      var s2 = card(350, 260, C.blue, "2 · FILTER");
      TX(s2, 480, 234, "context RESET ↺  (Mt kept)", { x: 480, "text-anchor": "middle", fill: C.orange, "font-size": 13.5, "font-weight": 700 });
      var rel = [], dis = [];
      for (var j = 0; j < 3; j++) rel.push(S("rect", { x: 386 + j * 30, y: 254, width: 24, height: 18, rx: 4, fill: C.blue, opacity: 0.9 }, s2));
      for (var k = 0; k < 3; k++) dis.push(S("rect", { x: 486 + k * 30, y: 254, width: 24, height: 18, rx: 4, fill: C.red, opacity: 0.9 }, s2));
      TX(s2, 425, 292, "signal", { x: 425, "text-anchor": "middle", "font-size": 12.5 });
      TX(s2, 535, 292, "distractors", { x: 535, "text-anchor": "middle", "font-size": 12.5, fill: C.red });
      TX(s2, 480, 330, "Retrieve · Summarize · Filter", { x: 480, "text-anchor": "middle", fill: C.blue, "font-size": 13.5, "font-weight": 700 });
      TX(s2, 480, 378, "keep the window lean", { x: 480, "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
      /* stage 3 */
      var s3 = card(660, 260, C.teal, "3 · SOLVE");
      S("rect", { x: 692, y: 236, width: 196, height: 40, rx: 8, fill: "#151b23", stroke: C.line }, s3);
      TX(s3, 790, 261, "query q arrives", { x: 790, "text-anchor": "middle", fill: C.ink, "font-size": 13.5 });
      S("line", { x1: 790, y1: 276, x2: 790, y2: 302, stroke: C.teal, "stroke-width": 2 }, s3);
      TX(s3, 790, 322, "Retrieve from Mt → answer Aq", { x: 790, "text-anchor": "middle", fill: C.teal, "font-size": 13.5, "font-weight": 700 });
      TX(s3, 790, 378, "only stage with task reward", { x: 790, "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
      /* arrows + persist note */
      var a12 = S("line", { x1: 300, y1: 296, x2: 300, y2: 296, stroke: C.dim, "stroke-width": 2 }, g);
      var a23 = S("line", { x1: 610, y1: 296, x2: 610, y2: 296, stroke: C.dim, "stroke-width": 2 }, g);
      var note = TX(g, 480, 466, "Mt persists across all 3 stages — C_t is reset between 1 → 2", { x: 480, "text-anchor": "middle", fill: C.orange, "font-size": 14.5, opacity: 0 });

      var cards = [s1, s2, s3];
      return { update: function (t) {
        var w1 = win(t, 0.04, 0.22), w2 = win(t, 0.3, 0.48), w3 = win(t, 0.56, 0.74);
        cards[0].setAttribute("opacity", w1); cards[1].setAttribute("opacity", w2); cards[2].setAttribute("opacity", w3);
        a12.setAttribute("x2", lerp(300, 350, w2));
        a23.setAttribute("x2", lerp(610, 660, w3));
        for (var i = 0; i < 4; i++) facts[i].setAttribute("fill", i < Math.round(w1 * 4) ? C.purple : C.grey);
        for (var k = 0; k < 3; k++) dis[k].setAttribute("opacity", 0.9 * (1 - win(t, 0.42 + k * 0.03, 0.5 + k * 0.03)));
        note.setAttribute("opacity", win(t, 0.78, 0.9));
      } };
    }
  );

  /* ================================================================
   * Scene 4 — step-wise GRPO
   * ============================================================== */
  step(
    "K rollouts per task earn a single terminal reward. Group-normalize it, then broadcast the advantage to EVERY step — memory actions that scored r=0 still learn from the task outcome.",
    "One terminal reward, broadcast to every step — memory actions get credit too.",
    function (g) {
      head(g, "Step-wise GRPO: one reward, every step");
      /* rollout strips */
      var rs = [1.4, 0.6, 2.2], names = ["rollout 1", "rollout 2", "rollout 3"];
      var strips = [], sq = [], vals = [];
      for (var i = 0; i < 3; i++) {
        var y = 186 + i * 62;
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 56, y + 22, names[i], { fill: C.sub, "font-size": 14 });
        var row = [];
        for (var j = 0; j < 5; j++) {
          var last = j === 4;
          var r = S("rect", { x: 150 + j * 56, y: y, width: 44, height: 30, rx: 6, fill: last ? "#12241f" : "#151b23", stroke: last ? C.teal : C.purple, "stroke-width": 1.5 }, grp);
          row.push(r);
        }
        TX(grp, 150 + 2 * 56 + 22, y + 45, "memory ops (rt = 0)", { x: 150 + 2 * 56 + 22, "text-anchor": "middle", "font-size": 11.5, fill: C.purple });
        var v = TX(grp, 470, y + 4, "", { fill: C.ink, "font-size": 15, "font-weight": 700 });
        strips.push(grp); sq.push(row); vals.push(v);
      }
      /* right: normalize + broadcast */
      var box = S("g", { opacity: 0 }, g);
      S("rect", { x: 580, y: 190, width: 330, height: 150, rx: 12, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, box);
      TX(box, 745, 224, "AT = (RT − μ) / σ", { x: 745, "text-anchor": "middle", fill: C.teal, "font-size": 21, "font-weight": 800, "font-family": "ui-monospace,Menlo,monospace" });
      TX(box, 745, 258, "advantage vs the group of K", { x: 745, "text-anchor": "middle", "font-size": 13.5 });
      TX(box, 745, 292, "broadcast:  At = AT  for all t", { x: 745, "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700, "font-family": "ui-monospace,Menlo,monospace" });
      TX(box, 745, 322, "→ GRPO update with KL anchor", { x: 745, "text-anchor": "middle", fill: C.sub, "font-size": 13.5 });
      var arrows = [];
      for (var m = 0; m < 3; m++) arrows.push(S("line", { x1: 580, y1: 265, x2: 580, y2: 201 + m * 62, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      TX(g, 56, 400, "1.4 → A = +1.0     0.6 → A = −0.9     2.2 → A = +1.3   (group z-score)", { fill: C.sub, "font-size": 14, opacity: 0, id: "agmem-z" });
      var zTx = g.lastChild;

      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          var w = win(t, 0.04 + i * 0.08, 0.16 + i * 0.08);
          strips[i].setAttribute("opacity", w);
          vals[i].textContent = w > 0.5 ? "RT = " + rs[i].toFixed(1) : "";
        }
        box.setAttribute("opacity", win(t, 0.34, 0.5));
        for (var m = 0; m < 3; m++) {
          var wa = win(t, 0.54 + m * 0.06, 0.62 + m * 0.06);
          arrows[m].setAttribute("opacity", wa);
          arrows[m].setAttribute("x2", lerp(580, 460, wa) * 0 + (1 - wa) * 580 + wa * 460);
          for (var j = 0; j < 4; j++) sq[m][j].setAttribute("stroke", wa > 0.6 ? C.teal : C.purple);
        }
        zTx.setAttribute("opacity", win(t, 0.76, 0.9));
      } };
    }
  );

  /* ================================================================
   * Scene 5 — headline results
   * ============================================================== */
  step(
    "Average over five benchmarks: 41.96 (Qwen2.5-7B) vs 37.14 best baseline, and 54.31 (Qwen3-4B) vs 45.74. RL alone adds +8.5 / +8.7 points over AgeMem-noRL.",
    "AgeMem tops all five benchmarks on both backbones — memory that trains.",
    function (g) {
      head(g, "Average score over 5 benchmarks (Table 2)");
      var groups = [
        { x: 50, title: "Qwen2.5-7B-Instruct",
          rows: [["No-Memory", 28.05, C.grey], ["A-Mem", 36.78, C.grey], ["Mem0", 37.14, C.grey], ["AgeMem-noRL", 33.43, C.orange], ["AgeMem", 41.96, C.teal]] },
        { x: 510, title: "Qwen3-4B-Instruct",
          rows: [["No-Memory", 43.97, C.grey], ["A-Mem", 45.74, C.grey], ["Mem0", 44.70, C.grey], ["AgeMem-noRL", 45.59, C.orange], ["AgeMem", 54.31, C.teal]] }
      ];
      var MAX = 55, BW = 180;
      var bars = [];
      for (var gi = 0; gi < 2; gi++) {
        var G = groups[gi];
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, G.x, 190, G.title, { fill: C.ink, "font-size": 16, "font-weight": 700 });
        for (var i = 0; i < G.rows.length; i++) {
          var y = 214 + i * 34, row = G.rows[i];
          TX(grp, G.x, y + 16, row[0], { "font-size": 13.5, fill: row[2] === C.teal ? C.ink : C.sub });
          var rect = S("rect", { x: G.x + 118, y: y, width: 0, height: 22, rx: 4, fill: row[2], opacity: row[2] === C.grey ? 0.75 : 0.95 }, grp);
          var val = TX(grp, G.x + 124, y + 16, "", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 });
          bars.push({ rect: rect, val: val, v: row[1], x0: G.x + 118, color: row[2], gi: gi });
        }
        /* group baseline: start animating group 2 slightly later */
        grp.setAttribute("data-gi", gi);
        bars[bars.length - G.rows.length].grp = grp;
      }
      var foot1 = TX(g, 50, 428, "", { fill: C.sub, "font-size": 15, opacity: 0 });
      foot1.textContent = "RL alone: +8.5 pts (Q2.5) · +8.7 pts (Q3) over AgeMem-noRL";
      var foot2 = TX(g, 50, 458, "", { fill: C.teal, "font-size": 15, opacity: 0, "font-weight": 700 });
      foot2.textContent = "Memory Quality: 0.533 / 0.605 — best on both backbones (Figure 2)";

      return { update: function (t) {
        for (var gi = 0; gi < 2; gi++) {
          var base = gi * 5, gw = win(t, 0.02 + gi * 0.06, 0.14 + gi * 0.06);
          bars[base].grp.setAttribute("opacity", gw);
          for (var i = 0; i < 5; i++) {
            var b = bars[base + i];
            var w = win(t, 0.16 + gi * 0.1 + i * 0.06, 0.34 + gi * 0.1 + i * 0.06);
            var bw = b.v / MAX * BW * w;
            b.rect.setAttribute("width", bw);
            b.val.setAttribute("x", b.x0 + bw + 6);
            b.val.textContent = b.v.toFixed(2);
            b.val.setAttribute("opacity", w > 0.85 ? 1 : 0);
          }
        }
        foot1.setAttribute("opacity", win(t, 0.66, 0.8));
        foot2.setAttribute("opacity", win(t, 0.78, 0.92));
      } };
    }
  );

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AgeMem: agents that learn to manage their own memory", { fill: C.ink, "font-size": 27, "font-weight": 800 });
    TX(svg, 40, 84, "Six memory tools · three-stage curriculum · step-wise GRPO (ACL 2026, SAC Highlight)", { "font-size": 17 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    /* controls */
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">◀ Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next ▶</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();