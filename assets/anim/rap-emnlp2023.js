/* Reasoning with Language Model is Planning with World Model (EMNLP 2023)
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rap-emnlp2023.js"></script>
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
  /* ---------- scene 1: the problem - one-pass CoT on a planning task ---------- */
  step("One-pass CoT fails on planning: it never checks the world",
    "Blocksworld: GPT-3 solves only ~1% of instances; humans 78% (paper intro)",
    function (g) {
      TX(g, 60, 132, "BLOCKSWORLD  -  a planning task", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var card = S("rect", { x: 60, y: 144, width: 330, height: 128, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var tbl = S("line", { x1: 84, y1: 246, x2: 250, y2: 246, stroke: C.sub, "stroke-width": 2 }, g);
      var bA = S("rect", { x: 92, y: 222, width: 36, height: 24, rx: 4, fill: C.teal, opacity: 0.85 }, g);
      var bB = S("rect", { x: 146, y: 222, width: 36, height: 24, rx: 4, fill: C.blue, opacity: 0.85 }, g);
      var bC = S("rect", { x: 200, y: 222, width: 36, height: 24, rx: 4, fill: C.orange, opacity: 0.85 }, g);
      var tA = TX(g, 100, 239, "A", { "font-size": 13, fill: "#0e1217", "font-weight": 700 });
      var tB = TX(g, 154, 239, "B", { "font-size": 13, fill: "#0e1217", "font-weight": 700 });
      var tC = TX(g, 208, 239, "C", { "font-size": 13, fill: "#0e1217", "font-weight": 700 });
      var start = TX(g, 84, 172, "start:  A   B   C   (all on table)", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      var goal = TX(g, 84, 196, "goal:   A on B,  B on C", { "font-size": 12, fill: C.teal, "font-family": "monospace" });
      var goalN = TX(g, 84, 268, "3 blocks, up to 6 actions; state space explodes with size", { "font-size": 10.5, fill: C.dim, opacity: 0 });
      TX(g, 430, 132, "CoT:  write actions one after another, no feedback", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var cbox = S("rect", { x: 430, y: 144, width: 470, height: 128, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var a1 = TX(g, 448, 172, "1.  PICKUP A", { "font-size": 12.5, fill: C.ink, "font-family": "monospace" });
      var a2 = TX(g, 448, 196, "2.  STACK A B        (A now on B)", { "font-size": 12.5, fill: C.ink, "font-family": "monospace" });
      var a3 = TX(g, 448, 220, "3.  STACK B C        (B still has A on it!)", { "font-size": 12.5, fill: C.red, "font-family": "monospace" });
      var ax = TX(g, 448, 250, "X  invalid - but the chain has no way to know", { "font-size": 12, fill: C.red, "font-weight": 700, opacity: 0 });
      var chips = [];
      var chipT = [];
      var labels = ["no world state", "no reward", "no backtracking"];
      var cx = 430;
      for (var i = 0; i < 3; i++) {
        var wch = 18 + labels[i].length * 7.2;
        chips.push(S("rect", { x: cx, y: 290, width: wch, height: 26, rx: 13, fill: "none", stroke: C.orange, opacity: 0 }, g));
        chipT.push(TX(g, cx + 9, 307, labels[i], { "font-size": 11.5, fill: C.orange, opacity: 0 }));
        cx += wch + 14;
      }
      var stat = TX(g, 60, 380, "GPT-3 success rate on Blocksworld:  ~1%        humans:  78%", { "font-size": 14, fill: C.ink, opacity: 0 });
      var stat2 = TX(g, 60, 406, "CoT pass@10 reaches only 0.23 / 0.07 / 0.00 on 2/4/6-step cases (Table 1)", { "font-size": 12, fill: C.sub, opacity: 0 });
      var why = TX(g, 60, 448, "planning needs search: try, check the resulting state, and undo dead ends", { "font-size": 13, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        card.setAttribute("opacity", clamp((t - 0.02) * 3, 0, 1));
        tbl.setAttribute("opacity", clamp((t - 0.04) * 3, 0, 1));
        bA.setAttribute("opacity", clamp((t - 0.06) * 3, 0, 1) * 0.85);
        tA.setAttribute("opacity", clamp((t - 0.06) * 3, 0, 1));
        bB.setAttribute("opacity", clamp((t - 0.08) * 3, 0, 1) * 0.85);
        tB.setAttribute("opacity", clamp((t - 0.08) * 3, 0, 1));
        bC.setAttribute("opacity", clamp((t - 0.10) * 3, 0, 1) * 0.85);
        tC.setAttribute("opacity", clamp((t - 0.10) * 3, 0, 1));
        start.setAttribute("opacity", clamp((t - 0.12) * 3, 0, 1));
        goal.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1));
        goalN.setAttribute("opacity", clamp((t - 0.18) * 3, 0, 1));
        cbox.setAttribute("opacity", clamp((t - 0.24) * 3, 0, 1));
        a1.setAttribute("opacity", clamp((t - 0.28) * 3, 0, 1));
        a2.setAttribute("opacity", clamp((t - 0.33) * 3, 0, 1));
        a3.setAttribute("opacity", clamp((t - 0.38) * 3, 0, 1));
        ax.setAttribute("opacity", clamp((t - 0.44) * 3, 0, 1));
        for (var i = 0; i < 3; i++) {
          chips[i].setAttribute("opacity", clamp((t - 0.5 - i * 0.04) * 3, 0, 1));
          chipT[i].setAttribute("opacity", clamp((t - 0.5 - i * 0.04) * 3, 0, 1));
        }
        stat.setAttribute("opacity", clamp((t - 0.66) * 3, 0, 1));
        stat2.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1));
        why.setAttribute("opacity", clamp((t - 0.84) * 3, 0, 1));
      } };
    });

  /* ---------- scene 2: the two-prompt trick ---------- */
  step("RAP trick: the same LLM is both agent and world model",
    "two prompts on one model: propose an action, then predict the state it causes",
    function (g) {
      TX(g, 60, 132, "ONE LLM, TWO PROMPTS  (LLaMA-33B, both roles)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var llm = S("rect", { x: 380, y: 150, width: 200, height: 64, rx: 12, fill: "#141b23", stroke: C.teal }, g);
      var l1 = TX(g, 414, 178, "LLM", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      var l2 = TX(g, 402, 198, "same weights", { "font-size": 11, fill: C.sub });
      var al = S("rect", { x: 60, y: 150, width: 270, height: 64, rx: 10, fill: "#141b23", stroke: C.blue }, g);
      var al1 = TX(g, 76, 176, "AGENT PROMPT  c", { "font-size": 12, fill: C.blue, "font-weight": 700 });
      var al2 = TX(g, 76, 196, "history of s,a  ->  next action a_t", { "font-size": 11.5, fill: C.ink, "font-family": "monospace" });
      var ar1 = S("line", { x1: 330, y1: 182, x2: 372, y2: 182, stroke: C.sub, "stroke-width": 2 }, g);
      var wl = S("rect", { x: 630, y: 150, width: 270, height: 64, rx: 10, fill: "#141b23", stroke: C.orange }, g);
      var wl1 = TX(g, 646, 176, "WORLD-MODEL PROMPT  c'", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      var wl2 = TX(g, 646, 196, "state + action  ->  next state s_t+1", { "font-size": 11.5, fill: C.ink, "font-family": "monospace" });
      var ar2 = S("line", { x1: 588, y1: 182, x2: 622, y2: 182, stroke: C.sub, "stroke-width": 2 }, g);
      var note = TX(g, 60, 252, "the world model is just the LLM answering 'what state does this action lead to?'", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 60, 300, "CoT trace - a bare chain of actions:", { "font-size": 12.5, fill: C.sub });
      var cot = TX(g, 60, 326, "a0 -> a1 -> a2 -> a3  ->  X   (no check, drifts off track)", { "font-size": 13.5, fill: C.red, "font-family": "monospace", opacity: 0 });
      TX(g, 60, 366, "RAP trace - every action lands in a state:", { "font-size": 12.5, fill: C.sub });
      var rap = TX(g, 60, 392, "s0 ->a0-> s1 ->a1-> s2 ->a2-> s3   OK   (goal check at each state)", { "font-size": 13.5, fill: C.teal, "font-family": "monospace", opacity: 0 });
      var bet = TX(g, 60, 448, "actions only count once the predicted state says they are legal and progress", { "font-size": 13, fill: C.ink, opacity: 0 });
      return { update: function (t) {
        llm.setAttribute("opacity", clamp((t - 0.03) * 3, 0, 1));
        l1.setAttribute("opacity", clamp((t - 0.05) * 3, 0, 1));
        l2.setAttribute("opacity", clamp((t - 0.07) * 3, 0, 1));
        al.setAttribute("opacity", clamp((t - 0.12) * 3, 0, 1));
        al1.setAttribute("opacity", clamp((t - 0.14) * 3, 0, 1));
        al2.setAttribute("opacity", clamp((t - 0.16) * 3, 0, 1));
        ar1.setAttribute("opacity", clamp((t - 0.18) * 3, 0, 1));
        wl.setAttribute("opacity", clamp((t - 0.26) * 3, 0, 1));
        wl1.setAttribute("opacity", clamp((t - 0.28) * 3, 0, 1));
        wl2.setAttribute("opacity", clamp((t - 0.30) * 3, 0, 1));
        ar2.setAttribute("opacity", clamp((t - 0.32) * 3, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.38) * 3, 0, 1));
        cot.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        rap.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        bet.setAttribute("opacity", clamp((t - 0.82) * 3, 0, 1));
      } };
    });
  /* ---------- scene 3: one MCTS iteration = four phases ---------- */
  step("RAP searches with MCTS: each iteration runs four phases",
    "selection -> expansion -> simulation -> back-propagation, repeated N times",
    function (g) {
      TX(g, 60, 132, "ONE MCTS ITERATION", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var nodes = [
        { id: "r",  x: 120, y: 320, c: C.teal },
        { id: "c1", x: 260, y: 220, c: C.teal },
        { id: "c2", x: 260, y: 330, c: C.sub },
        { id: "c3", x: 260, y: 430, c: C.sub },
        { id: "g1", x: 400, y: 175, c: C.sub },
        { id: "g2", x: 400, y: 265, c: C.sub },
        { id: "x1", x: 400, y: 355, c: C.orange },
        { id: "e1", x: 545, y: 355, c: C.blue }
      ];
      var pos = {};
      nodes.forEach(function (n) { pos[n.id] = n; });
      function edge(a, b, attrs) {
        var e = { x1: pos[a].x + 11, y1: pos[a].y, x2: pos[b].x - 11, y2: pos[b].y };
        var k = ["x1", "y1", "x2", "y2"];
        for (var q in attrs) e[q] = attrs[q];
        return S("line", e, g);
      }
      function dot(n, r) {
        return S("circle", { cx: n.x, cy: n.y, r: r || 10, fill: "#0e1217", stroke: n.c, "stroke-width": 2 }, g);
      }
      var eR1 = edge("r", "c1", { stroke: C.red, "stroke-width": 3 });
      var eR2 = edge("c1", "g1", { stroke: C.red, "stroke-width": 3 });
      var eS1 = edge("r", "c2", { stroke: C.line, "stroke-width": 2 });
      var eS2 = edge("r", "c3", { stroke: C.line, "stroke-width": 2 });
      var eS3 = edge("c1", "g2", { stroke: C.line, "stroke-width": 2 });
      var eX1 = edge("g1", "x1", { stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" });
      var eX2 = edge("g2", "x1", { stroke: C.line, "stroke-width": 2, "stroke-dasharray": "5 4" });
      var eSim = edge("x1", "e1", { stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "4 4" });
      var dR = dot(pos.r), dC1 = dot(pos.c1), dC2 = dot(pos.c2), dC3 = dot(pos.c3);
      var dG1 = dot(pos.g1), dG2 = dot(pos.g2), dX1 = dot(pos.x1, 12), dE1 = dot(pos.e1, 9);
      var nR = TX(g, pos.r.x - 8, pos.r.y + 30, "s0", { "font-size": 11, fill: C.sub });
      var nC1 = TX(g, pos.c1.x - 10, pos.c1.y + 28, "s1", { "font-size": 11, fill: C.sub });
      var nX1 = TX(g, pos.x1.x - 16, pos.x1.y + 30, "new s", { "font-size": 11, fill: C.orange });
      var nE1 = TX(g, pos.e1.x - 24, pos.e1.y + 28, "terminal", { "font-size": 11, fill: C.blue });
      var ph = [];
      var phT = [];
      var phases = [
        ["1  SELECT", "walk down by PUCT: high Q, rarely tried", C.red],
        ["2  EXPAND", "add one new state + action (dashed)", C.orange],
        ["3  SIMULATE", "roll out to a terminal, read reward", C.blue],
        ["4  BACK-PROP", "push reward up: Q values update", C.teal]
      ];
      for (var i = 0; i < 4; i++) {
        ph.push(S("rect", { x: 620, y: 150 + i * 78, width: 280, height: 64, rx: 10, fill: "#141b23", stroke: phases[i][2] }, g));
        phT.push(TX(g, 636, 174 + i * 78, phases[i][0], { "font-size": 12.5, fill: phases[i][2], "font-weight": 700 }));
        phT.push(TX(g, 636, 196 + i * 78, phases[i][1], { "font-size": 11.5, fill: C.ink }));
      }
      var bp = S("path", { d: "M 545 345 Q 330 180 132 310", fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "200", "stroke-dashoffset": "200" }, g);
      var bpT = TX(g, 150, 195, "back-prop: Q(s,a) updated", { "font-size": 11, fill: C.teal, opacity: 0 });
      var rep = TX(g, 60, 480, "repeat for N iterations; best path = highest-reward iteration", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        var p1 = clamp((t - 0.05) * 4, 0, 1), p2 = clamp((t - 0.25) * 4, 0, 1),
            p3 = clamp((t - 0.45) * 4, 0, 1), p4 = clamp((t - 0.65) * 4, 0, 1);
        eR1.setAttribute("opacity", p1); eR2.setAttribute("opacity", p1);
        dR.setAttribute("opacity", clamp(t * 6, 0, 1)); dC1.setAttribute("opacity", clamp(t * 6, 0, 1));
        dC2.setAttribute("opacity", clamp(t * 6, 0, 1)); dC3.setAttribute("opacity", clamp(t * 6, 0, 1));
        eS1.setAttribute("opacity", clamp(t * 6, 0, 1)); eS2.setAttribute("opacity", clamp(t * 6, 0, 1));
        eS3.setAttribute("opacity", clamp(t * 6, 0, 1));
        nR.setAttribute("opacity", clamp(t * 6, 0, 1)); nC1.setAttribute("opacity", clamp(t * 6, 0, 1));
        dG1.setAttribute("opacity", clamp(t * 6, 0, 1)); dG2.setAttribute("opacity", clamp(t * 6, 0, 1));
        eX1.setAttribute("opacity", p2); eX2.setAttribute("opacity", p2);
        dX1.setAttribute("opacity", p2); nX1.setAttribute("opacity", p2);
        eSim.setAttribute("opacity", p3); dE1.setAttribute("opacity", p3); nE1.setAttribute("opacity", p3);
        bp.setAttribute("stroke-dashoffset", String(200 * (1 - p4)));
        bpT.setAttribute("opacity", p4);
        for (var i = 0; i < 4; i++) {
          var on = [p1, p2, p3, p4][i];
          ph[i].setAttribute("opacity", 0.35 + 0.65 * on);
          phT[i * 2].setAttribute("opacity", 0.45 + 0.55 * on);
          phT[i * 2 + 1].setAttribute("opacity", 0.45 + 0.55 * on);
        }
        rep.setAttribute("opacity", clamp((t - 0.85) * 4, 0, 1));
      } };
    });

  /* ---------- scene 4: rewards and the selection rule ---------- */
  step("Reward design + PUCT decide where the search spends samples",
    "combined reward r_t = r_t1^a * r_t2^(1-a);  PUCT balances value vs visits",
    function (g) {
      TX(g, 60, 132, "FOUR REWARD TYPES  (mix any two; tuned per task)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var rw = [];
      var rwT = [];
      var rewards = [
        ["action likelihood", "P(a_t | history) from the agent prompt"],
        ["state confidence", "P(s_t+1 | s_t, a_t) from the world model"],
        ["self-evaluation", "P('Yes' | 'is this right?') from the LLM"],
        ["task heuristics", "e.g. goal conditions met (Blocksworld)"]
      ];
      for (var i = 0; i < 4; i++) {
        var x = 60 + (i % 2) * 440, y = 146 + Math.floor(i / 2) * 64;
        rw.push(S("rect", { x: x, y: y, width: 420, height: 52, rx: 9, fill: "#141b23", stroke: C.line }, g));
        rwT.push(TX(g, x + 14, y + 22, (i + 1) + ".  " + rewards[i][0], { "font-size": 12.5, fill: C.ink, "font-weight": 700 }));
        rwT.push(TX(g, x + 14, y + 42, rewards[i][1], { "font-size": 11.5, fill: C.sub }));
      }
      var fbox = S("rect", { x: 60, y: 290, width: 420, height: 52, rx: 9, fill: "#141b23", stroke: C.orange }, g);
      var ft = TX(g, 74, 312, "combined reward:", { "font-size": 11.5, fill: C.orange });
      var feq = TX(g, 74, 334, "r_t = r_t1^a  *  r_t2^(1-a)", { "font-size": 14, fill: C.ink, "font-family": "monospace" });
      var ab = TX(g, 300, 334, "a trades the two off", { "font-size": 11, fill: C.dim });
      TX(g, 520, 296, "selection rule (PUCT, Eq. 1):", { "font-size": 12, fill: C.sub });
      var pbox = S("rect", { x: 520, y: 306, width: 380, height: 52, rx: 9, fill: "#141b23", stroke: C.blue }, g);
      var peq = TX(g, 534, 328, "a* = argmax_a [ Q(s,a)", { "font-size": 13, fill: C.ink, "font-family": "monospace" });
      var peq2 = TX(g, 534, 348, "      + w*sqrt( ln N(s) / N(s,a) ) ]", { "font-size": 13, fill: C.ink, "font-family": "monospace" });
      var sym = TX(g, 520, 384, "Q = value   N(s) = visits   N(s,a) = action visits", { "font-size": 11, fill: C.dim });
      var sym2 = TX(g, 520, 402, "w = exploration weight - rare actions get tried", { "font-size": 11, fill: C.dim });
      var abl = S("rect", { x: 60, y: 372, width: 420, height: 84, rx: 9, fill: "#141b23", stroke: C.line }, g);
      var abT1 = TX(g, 74, 394, "Blocksworld ablation (Table 5), avg success:", { "font-size": 11.5, fill: C.sub });
      var abT2 = TX(g, 74, 416, "likelihood only 0.46    goal only 0.21", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      var abT3 = TX(g, 74, 438, "both (a=0.5): 0.88    no reward: 0.02", { "font-size": 12, fill: C.teal, "font-family": "monospace" });
      var bet = TX(g, 520, 448, "reward signal is what makes search better than sampling", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          rw[i].setAttribute("opacity", clamp((t - 0.04 - i * 0.04) * 4, 0, 1));
          rwT[i * 2].setAttribute("opacity", clamp((t - 0.04 - i * 0.04) * 4, 0, 1));
          rwT[i * 2 + 1].setAttribute("opacity", clamp((t - 0.04 - i * 0.04) * 4, 0, 1));
        }
        fbox.setAttribute("opacity", clamp((t - 0.26) * 4, 0, 1));
        ft.setAttribute("opacity", clamp((t - 0.26) * 4, 0, 1));
        feq.setAttribute("opacity", clamp((t - 0.30) * 4, 0, 1));
        ab.setAttribute("opacity", clamp((t - 0.30) * 4, 0, 1));
        pbox.setAttribute("opacity", clamp((t - 0.40) * 4, 0, 1));
        peq.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        peq2.setAttribute("opacity", clamp((t - 0.44) * 4, 0, 1));
        sym.setAttribute("opacity", clamp((t - 0.48) * 4, 0, 1));
        sym2.setAttribute("opacity", clamp((t - 0.50) * 4, 0, 1));
        abl.setAttribute("opacity", clamp((t - 0.58) * 4, 0, 1));
        abT1.setAttribute("opacity", clamp((t - 0.60) * 4, 0, 1));
        abT2.setAttribute("opacity", clamp((t - 0.64) * 4, 0, 1));
        abT3.setAttribute("opacity", clamp((t - 0.68) * 4, 0, 1));
        bet.setAttribute("opacity", clamp((t - 0.85) * 4, 0, 1));
      } };
    });

  /* ---------- scene 5: Blocksworld case study, CoT vs RAP traces ---------- */
  step("Case study: RAP's trace stays on the table; CoT's walks off",
    "Table 4 (Llama-2 70B): RAP(10) avg success 0.65 easy / 0.51 hard vs CoT 0.08 / 0.05",
    function (g) {
      TX(g, 60, 132, "GOAL: A on B, B on C    |    start: A, B, C all on table", { "font-size": 12.5, fill: C.teal, "font-family": "monospace" });
      TX(g, 60, 168, "CoT trace", { "font-size": 13, fill: C.red, "font-weight": 700 });
      var cl = S("rect", { x: 60, y: 180, width: 400, height: 190, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var c1 = TX(g, 76, 208, "1. STACK A B", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      var c2 = TX(g, 76, 232, "2. STACK B C      (A is on B!)", { "font-size": 12, fill: C.red, "font-family": "monospace" });
      var c3 = TX(g, 76, 256, "3. UNSTACK ...    (confused, drifts)", { "font-size": 12, fill: C.sub, "font-family": "monospace" });
      var c4 = TX(g, 76, 280, "4. PICKUP C       (goal not reached)", { "font-size": 12, fill: C.sub, "font-family": "monospace" });
      var cx = TX(g, 76, 316, "X  never reaches the goal", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      var cn = TX(g, 76, 346, "no state is ever written down, so errors pile up", { "font-size": 11, fill: C.dim });
      TX(g, 500, 168, "RAP trace  (world model + search)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var rl = S("rect", { x: 500, y: 180, width: 400, height: 190, rx: 10, fill: "#141b23", stroke: C.teal }, g);
      var r1 = TX(g, 516, 208, "s1: PICKUP A     -> A in hand   OK", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      var r2 = TX(g, 516, 232, "s2: STACK A B    -> A on B      OK", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      var r3 = TX(g, 516, 256, "s3: A blocks B   -> UNSTACK A C (backtrack)", { "font-size": 12, fill: C.orange, "font-family": "monospace" });
      var r4 = TX(g, 516, 280, "s4: STACK B C, STACK A B  -> goal", { "font-size": 12, fill: C.ink, "font-family": "monospace" });
      var rx = TX(g, 516, 316, "OK  goal reached; reward spikes at goal", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      var rn = TX(g, 516, 346, "each action is scored against its predicted state", { "font-size": 11, fill: C.dim });
      TX(g, 60, 410, "avg success over 6 difficulty levels (Table 4):", { "font-size": 12, fill: C.sub });
      var h1 = TX(g, 60, 436, "easy   CoT 0.08   ->   RAP(10) 0.65", { "font-size": 12.5, fill: C.ink, "font-family": "monospace", opacity: 0 });
      var h2 = TX(g, 500, 436, "hard   CoT 0.05   ->   RAP(10) 0.51", { "font-size": 12.5, fill: C.ink, "font-family": "monospace", opacity: 0 });
      var bet = TX(g, 60, 472, "backtracking is possible because every state is explicit and revisitable", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        cl.setAttribute("opacity", clamp((t - 0.04) * 4, 0, 1));
        c1.setAttribute("opacity", clamp((t - 0.10) * 4, 0, 1));
        c2.setAttribute("opacity", clamp((t - 0.16) * 4, 0, 1));
        c3.setAttribute("opacity", clamp((t - 0.22) * 4, 0, 1));
        c4.setAttribute("opacity", clamp((t - 0.28) * 4, 0, 1));
        cx.setAttribute("opacity", clamp((t - 0.34) * 4, 0, 1));
        cn.setAttribute("opacity", clamp((t - 0.36) * 4, 0, 1));
        rl.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        r1.setAttribute("opacity", clamp((t - 0.48) * 4, 0, 1));
        r2.setAttribute("opacity", clamp((t - 0.54) * 4, 0, 1));
        r3.setAttribute("opacity", clamp((t - 0.60) * 4, 0, 1));
        r4.setAttribute("opacity", clamp((t - 0.66) * 4, 0, 1));
        rx.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1));
        rn.setAttribute("opacity", clamp((t - 0.74) * 4, 0, 1));
        h1.setAttribute("opacity", clamp((t - 0.80) * 4, 0, 1));
        h2.setAttribute("opacity", clamp((t - 0.84) * 4, 0, 1));
        bet.setAttribute("opacity", clamp((t - 0.90) * 4, 0, 1));
      } };
    });

  /* ---------- scene 6: headline results ---------- */
  step("Headline: search + world model beats bigger samples and bigger models",
    "Table 1 (Blocksworld, by plan length) and Table 2 (GSM-8K accuracy)",
    function (g) {
      TX(g, 60, 132, "BLOCKSWORLD, BY PLAN LENGTH  (Table 1, LLaMA-33B)", { "font-size": 12.5, fill: C.sub, "font-weight": 700 });
      var groups = [
        { name: "2-step", vals: [0.17, 0.50, 1.00] },
        { name: "4-step", vals: [0.02, 0.63, 0.88] },
        { name: "6-step", vals: [0.00, 0.40, 0.42] }
      ];
      var methods = ["CoT", "CoT (GPT-4)", "RAP (20)"];
      var cols = [C.sub, C.blue, C.teal];
      var baseY = 400, maxH = 210, maxV = 1.0;
      var bars = [], vals = [];
      for (var gi = 0; gi < 3; gi++) {
        var gx = 100 + gi * 150;
        for (var bi = 0; bi < 3; bi++) {
          var v = groups[gi].vals[bi];
          var h = Math.max(2, v / maxV * maxH);
          bars.push(S("rect", { x: gx + bi * 34, y: baseY, width: 26, height: 0, rx: 3, fill: cols[bi], opacity: bi === 2 ? 1 : 0.75 }, g));
          vals.push(TX(g, gx + bi * 34 - 2, baseY - h - 6, v.toFixed(2), { "font-size": 10.5, fill: cols[bi], opacity: 0 }));
        }
        var gl = TX(g, gx + 18, baseY + 20, groups[gi].name, { "font-size": 11.5, fill: C.sub });
      }
      var axl = S("line", { x1: 80, y1: baseY, x2: 540, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
      var leg = [];
      for (var li = 0; li < 3; li++) {
        leg.push(S("rect", { x: 80, y: 442 + li * 0, width: 0, height: 0 }, g));
      }
      var lg = TX(g, 80, 452, "CoT", { "font-size": 11.5, fill: C.sub });
      var lg2 = TX(g, 130, 452, "CoT (GPT-4)", { "font-size": 11.5, fill: C.blue });
      var lg3 = TX(g, 240, 452, "RAP (20 iters)", { "font-size": 11.5, fill: C.teal });
      TX(g, 600, 132, "GSM-8K accuracy (Table 2)", { "font-size": 12.5, fill: C.sub, "font-weight": 700 });
      var g1 = TX(g, 600, 166, "CoT                29.4", { "font-size": 12.5, fill: C.dim, "font-family": "monospace", opacity: 0 });
      var g2 = TX(g, 600, 190, "CoT + SC(10)       46.8", { "font-size": 12.5, fill: C.sub, "font-family": "monospace", opacity: 0 });
      var g3 = TX(g, 600, 214, "RAP (10)           48.6", { "font-size": 12.5, fill: C.teal, "font-family": "monospace", opacity: 0 });
      var g4 = TX(g, 600, 238, "RAP + aggr         51.6", { "font-size": 12.5, fill: C.teal, "font-family": "monospace", "font-weight": 700, opacity: 0 });
      var pr = TX(g, 600, 286, "PrOntoQA proof acc:  64.8 -> 78.8", { "font-size": 12, fill: C.ink, "font-family": "monospace", opacity: 0 });
      var hl = TX(g, 600, 330, "+33% relative over GPT-4 CoT", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      var hl2 = TX(g, 600, 356, "avg 64% success on Blocksworld;", { "font-size": 12, fill: C.ink, opacity: 0 });
      var hl3 = TX(g, 600, 376, "6-step plans (space up to 56) solved 42%", { "font-size": 12, fill: C.ink, opacity: 0 });
      return { update: function (t) {
        for (var k = 0; k < bars.length; k++) {
          var gi = Math.floor(k / 3), bi = k % 3;
          var prog = clamp((t - 0.05 - gi * 0.10 - bi * 0.03) * 5, 0, 1);
          var v = groups[gi].vals[bi];
          var h = Math.max(2, v / maxV * maxH);
          bars[k].setAttribute("height", String(h * prog));
          bars[k].setAttribute("y", String(baseY - h * prog));
          vals[k].setAttribute("opacity", prog > 0.9 ? 1 : 0);
        }
        g1.setAttribute("opacity", clamp((t - 0.42) * 4, 0, 1));
        g2.setAttribute("opacity", clamp((t - 0.48) * 4, 0, 1));
        g3.setAttribute("opacity", clamp((t - 0.54) * 4, 0, 1));
        g4.setAttribute("opacity", clamp((t - 0.60) * 4, 0, 1));
        pr.setAttribute("opacity", clamp((t - 0.66) * 4, 0, 1));
        hl.setAttribute("opacity", clamp((t - 0.76) * 4, 0, 1));
        hl2.setAttribute("opacity", clamp((t - 0.82) * 4, 0, 1));
        hl3.setAttribute("opacity", clamp((t - 0.86) * 4, 0, 1));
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
TX(svg, 40, 54, "RAP: Reasoning as Planning with a World Model", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Hao et al. - EMNLP 2023 - one LLM as agent + world model, searched with MCTS", { "font-size": 16, fill: C.sub });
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
