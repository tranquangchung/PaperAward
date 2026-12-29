/* Memory-R1: Enhancing LLM Agents to Manage and Utilize Memories via RL (Yan et al., arXiv 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/memory-r1-arxiv2025.js"></script>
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

  /* ---------- palette (same family as the site's other anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", yellow: "#facc15"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* token chip helper: rounded rect + label, returns {box, tx} */
  function chip(parent, x, y, w, h, label, fill, stroke, txFill, fs) {
    var b = S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke, "stroke-width": 1.2 }, parent);
    var t = TX(parent, x + w / 2, y + h / 2 + (fs || 13) * 0.35, label, {
      "font-size": fs || 13, fill: txFill || C.ink, "text-anchor": "middle", "font-weight": 600
    });
    return { box: b, tx: t };
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.6, "marker-end": "url(#mArr)" + (parent._mid || "") }, parent);
  }
  function box(parent, x, y, w, h, label, sub, stroke) {
    var g = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#141b23", stroke: stroke || C.line, "stroke-width": 1.4 }, g);
    TX(g, x + w / 2, y + 24, label, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(g, x + w / 2, y + 44, sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    return g;
  }

  /* ============ scene 1 — the problem: memory ops decided by hand-written prompts ============ */
  step("The problem: LLM agent memory is run by hand-written prompts. A 'Memory Manager' LLM decides ADD / UPDATE / DELETE / NOOP for every new fact — judgment calls where prompted LLMs are unreliable.",
    "LOCOMO dialogues ~600 turns / ~26K tokens · retriever surfaces up to 60 memories · ops chosen by prompt only",
    function (g) {
      TX(g, 60, 124, "A long-running assistant conversation (LOCOMO: ~600 turns, ~26K tokens):", { "font-size": 14, fill: C.sub });
      var bub = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 138, width: 330, height: 52, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.3 }, bub);
      TX(bub, 76, 160, "user: “Actually, our new dog is", { "font-size": 13.5, fill: C.ink });
      TX(bub, 76, 178, "also named Buddy.”", { "font-size": 13.5, fill: C.ink });
      var mgr = box(g, 452, 128, 190, 74, "Memory Manager", "prompt-engineered LLM", C.purple);
      mgr.setAttribute("opacity", 0);
      var rules = [];
      rules.push(chip(g, 430, 222, 234, 26, "new fact → ADD", "#1a1626", C.purple, C.purple, 12.5));
      rules.push(chip(g, 430, 254, 234, 26, "conflict → DELETE + ADD", "#1a1626", C.purple, C.purple, 12.5));
      rules.push(chip(g, 430, 286, 234, 26, "refine → UPDATE  ·  else NOOP", "#1a1626", C.purple, C.purple, 12.5));
      var st = S("g", { opacity: 0 }, g);
      S("rect", { x: 726, y: 128, width: 172, height: 184, rx: 9, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, st);
      TX(st, 812, 152, "memory store", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(st, 742, 178, "“User has a dog named Buddy.”", { "font-size": 11.5, fill: C.sub });
      TX(st, 742, 200, "“User adopted a dog in 2019.”", { "font-size": 11.5, fill: C.sub });
      TX(st, 742, 222, "“User lives in Freiburg.”", { "font-size": 11.5, fill: C.sub });
      TX(st, 742, 244, "“…up to 60 retrieved”", { "font-size": 11.5, fill: C.dim });
      var w1 = TX(g, 60, 330, "✕  Every write is a judgment call the prompt has to get right — one bad DELETE corrupts the store", { "font-size": 15, fill: C.red, opacity: 0 });
      var w2 = TX(g, 60, 358, "✕  No training signal: prompt-engineered memory systems are never updated from outcomes", { "font-size": 15, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "ops the prompt must choose" },
        { x: 480, c: C.blue, label: "memories retrieved per query" },
        { x: 764, c: C.red, label: "training signals for the manager" }
      ]);
      ctr.hide(0);
      ctr.set(["4", "≤60", "0"]);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 3 - 0.2, 0, 1);
          bub.setAttribute("opacity", a);
          mgr.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          st.setAttribute("opacity", clamp(e * 3 - 0.9, 0, 1));
          for (var i = 0; i < rules.length; i++) {
            var o = clamp(e * 3.2 - 1.2 - i * 0.35, 0, 1);
            rules[i].box.setAttribute("opacity", o); rules[i].tx.setAttribute("opacity", o);
          }
          w1.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          w2.setAttribute("opacity", clamp(e * 3.2 - 2.6, 0, 1));
          ctr.hide(clamp(e * 3.2 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 2 — the Buddy example: DELETE+ADD vs UPDATE ============ */
  step("Same turn, two managers (Figure 1 of the paper). The prompt-engineered one deletes the old card and adds a new one — two writes, with a window where the store contradicts itself. The RL policy picks UPDATE: one small edit.",
    "old card: “User has a dog named Buddy” · new fact also says Buddy · vanilla: DELETE+ADD · Memory-R1: UPDATE",
    function (g) {
      var old = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 126, width: 340, height: 44, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.3 }, old);
      TX(old, 76, 146, "memory card:", { "font-size": 12.5, fill: C.dim });
      TX(old, 76, 162, "“User has a dog named Buddy.”", { "font-size": 13.5, fill: C.ink, "font-weight": 600 });
      var turn = TX(g, 60, 204, "new turn: “Actually, our new dog is also named Buddy.”", { "font-size": 14, fill: C.blue, opacity: 0 });
      var rA = S("g", { opacity: 0 }, g);
      TX(rA, 60, 246, "prompt-engineered manager:", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
      var cA1 = chip(rA, 60, 256, 130, 30, "DELETE old", "#2a1420", C.red, C.red, 13);
      var cA2 = chip(rA, 204, 256, 110, 30, "ADD new", "#2a1420", C.red, C.red, 13);
      TX(rA, 336, 276, "two writes", { "font-size": 13, fill: C.sub });
      TX(rA, 60, 312, "✕  in between, the store may hold both or neither — and it never learns this was wrong", { "font-size": 13.5, fill: C.red });
      var rB = S("g", { opacity: 0 }, g);
      TX(rB, 60, 356, "Memory-R1 policy (RL-trained):", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      var cB1 = chip(rB, 60, 366, 110, 30, "UPDATE", "#123328", C.teal, C.teal, 13);
      TX(rB, 192, 386, "one edit → “User has a dog named Buddy.” stays, refined", { "font-size": 13.5, fill: C.ink });
      TX(rB, 60, 420, "✓  the choice is a learned policy, graded by whether answers later come out right", { "font-size": 13.5, fill: C.teal });
      return {
        update: function (tt) {
          var e = ease(tt);
          old.setAttribute("opacity", clamp(e * 3 - 0.1, 0, 1));
          turn.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          rA.setAttribute("opacity", clamp(e * 3 - 0.9, 0, 1));
          rB.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 3 — stage 1: the Memory Manager as a learned policy ============ */
  step("Stage 1 — Memory Manager. Each incoming turn yields a fact x; a retriever pulls the relevant old memories M_old; a policy πθ chooses an operation o and a (possibly rewritten) memory m′; the framework executes o on the store.",
    "(o, m′) ∼ πθ(· | x, M_old)  with  o ∈ {ADD, UPDATE, DELETE, NOOP} — small targeted edits, no bulk rewriting",
    function (g) {
      var bTurn = box(g, 60, 150, 130, 58, "turn", "new user input", C.blue);
      var bExt = box(g, 226, 150, 130, 58, "extractor", "fact x", C.blue);
      var bRet = box(g, 392, 150, 150, 58, "retriever", "old memories M_old", C.orange);
      var bPol = box(g, 578, 150, 150, 74, "policy πθ", "the trained LLM", C.teal);
      var bExec = box(g, 764, 150, 132, 58, "framework", "executes o", C.purple);
      var a1 = arrow(g, 194, 179, 222, 179, C.dim);
      var a2 = arrow(g, 360, 179, 388, 179, C.dim);
      var a3 = arrow(g, 546, 179, 574, 179, C.dim);
      var a4 = arrow(g, 732, 179, 760, 179, C.dim);
      var ops = [];
      ops.push(chip(g, 500, 280, 92, 30, "ADD", "#123328", C.teal, C.teal, 13));
      ops.push(chip(g, 602, 280, 92, 30, "UPDATE", "#123328", C.teal, C.teal, 13));
      ops.push(chip(g, 704, 280, 92, 30, "DELETE", "#2a1420", C.red, C.red, 13));
      ops.push(chip(g, 806, 280, 92, 30, "NOOP", "#1b2230", C.line, C.sub, 13));
      var eq = TX(g, 60, 360, "(o, m′)  ∼  πθ( · | x, M_old )        o ∈ {ADD, UPDATE, DELETE, NOOP}", {
        "font-size": 16, fill: C.ink, "font-weight": 600, opacity: 0
      });
      var note = TX(g, 60, 396, "only small targeted edits reach the store — the policy learns which one is right from outcomes, not prompts", {
        "font-size": 13.5, fill: C.sub, opacity: 0
      });
      var grps = [bTurn, bExt, bRet, bPol, bExec];
      var arrs = [a1, a2, a3, a4];
      return {
        update: function (tt) {
          var e = ease(tt), i;
          for (i = 0; i < grps.length; i++) {
            var o = clamp(e * 3.4 - i * 0.5, 0, 1);
            grps[i].setAttribute("opacity", o);
          }
          for (i = 0; i < arrs.length; i++) arrs[i].setAttribute("opacity", clamp(e * 3.4 - i * 0.5 - 0.2, 0, 1));
          for (i = 0; i < ops.length; i++) {
            var oo = clamp(e * 3.4 - 2.0 - i * 0.3, 0, 1);
            ops[i].box.setAttribute("opacity", oo); ops[i].tx.setAttribute("opacity", oo);
          }
          eq.setAttribute("opacity", clamp(e * 3.4 - 2.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 3.6 - 2.9, 0, 1));
        }
      };
    });

  /* ============ scene 4 — one outcome reward, frozen answerer ============ */
  step("The reward: a FROZEN vanilla answerer answers questions using whatever the store now holds. Score it by exact match against the gold answer — R = EM(ŷ, y*) ∈ {0, 1}. That single outcome reward trains the Memory Manager with PPO or GRPO.",
    "no labels needed for ADD/UPDATE/DELETE/NOOP — the reward is the downstream answer, self-supervised",
    function (g) {
      var bStore = box(g, 60, 140, 150, 58, "memory store", "after manager edits", C.orange);
      var bAns = box(g, 256, 140, 190, 58, "answerer (frozen ❄)", "vanilla LLM, no training", C.blue);
      var bY = box(g, 492, 140, 120, 58, "answer ŷ", "from the store", C.sub);
      var bGold = box(g, 658, 140, 150, 58, "gold y*", "dataset answer", C.dim);
      arrow(g, 214, 169, 252, 169, C.dim);
      arrow(g, 450, 169, 488, 169, C.dim);
      var eq = chip(g, 256, 244, 386, 36, "R = EM(ŷ, y*)  ∈ {0, 1}   — exact string match", "#141b23", C.teal, C.teal, 14.5);
      var back = S("path", { d: "M 351 202 C 351 238, 733 238, 733 202", fill: "none", stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var credit = TX(g, 430, 322, "reward flows back to the Memory Manager policy — credit lands on the operations that made the answer right", {
        "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0
      });
      var r1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 348, width: 400, height: 44, rx: 8, fill: "#141b23", stroke: C.purple, "stroke-width": 1.2 }, r1);
      TX(r1, 74, 366, "PPO:", { "font-size": 12.5, fill: C.purple, "font-weight": 700 });
      TX(r1, 74, 384, "actor + critic value baseline, clipped surrogate", { "font-size": 12, fill: C.sub });
      var r2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 484, y: 348, width: 412, height: 44, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, r2);
      TX(r2, 498, 366, "GRPO:", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(r2, 498, 384, "G samples per question, z-score advantage — no critic", { "font-size": 12, fill: C.sub });
      return {
        update: function (tt) {
          var e = ease(tt);
          bStore.setAttribute("opacity", clamp(e * 3 - 0.1, 0, 1));
          bAns.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          bY.setAttribute("opacity", clamp(e * 3 - 0.9, 0, 1));
          bGold.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          eq.box.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          eq.tx.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          back.setAttribute("opacity", clamp(e * 3 - 1.9, 0, 1));
          credit.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          r1.setAttribute("opacity", clamp(e * 3.2 - 2.5, 0, 1));
          r2.setAttribute("opacity", clamp(e * 3.4 - 2.9, 0, 1));
        }
      };
    });

  /* ============ scene 5 — stage 2: the Answer Agent and Memory Distillation ============ */
  step("Stage 2 — Answer Agent. Given the question and up to 60 retrieved memories, the agent distills them down to what matters and answers y ∼ π_ans(· | q, M_ret). It is RL-trained with the same exact-match reward — distillation is learned, not a filter module.",
    "Memory Distillation adds +4.07 F1 (40.95 → 45.02, LOCOMO, LLaMA-8B) — Table 4",
    function (g) {
      TX(g, 60, 126, "retrieved memories (up to 60 per query):", { "font-size": 13.5, fill: C.sub });
      var cards = [], i;
      for (i = 0; i < 12; i++) {
        cards.push(S("rect", { x: 60 + i * 24, y: 138, width: 18, height: 44, rx: 3, fill: "#1b2230", stroke: C.line, "stroke-width": 1 }, g));
      }
      var hot = [2, 5, 8, 9];
      for (i = 0; i < hot.length; i++) {
        cards[hot[i]].setAttribute("fill", "#123328");
        cards[hot[i]].setAttribute("stroke", C.teal);
      }
      var bAg = box(g, 60, 216, 200, 62, "Answer Agent π_ans", "retrieves, distills, answers", C.teal);
      arrow(g, 160, 190, 160, 212, C.teal);
      var few = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 222, width: 120, height: 50, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.3 }, few);
      TX(few, 360, 242, "4–8 relevant", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(few, 360, 260, "memories kept", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 264, 247, 296, 247, C.teal);
      var bOut = box(g, 466, 216, 180, 62, "answer y", "y ∼ π_ans(· | q, M_ret)", C.blue);
      arrow(g, 424, 247, 462, 247, C.dim);
      var n1 = TX(g, 60, 330, "✓  trained with the same EM reward — no distillation labels, no filter model", { "font-size": 14, fill: C.teal, opacity: 0 });
      var n2 = TX(g, 60, 360, "✓  pairing compounds: RL Answer Agent gains F1 +19.72 with a GPT-4o-mini manager vs +10.10 with a vanilla-LLaMA one", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (tt) {
          var e = ease(tt);
          for (i = 0; i < cards.length; i++) cards[i].setAttribute("opacity", clamp(e * 3 - i * 0.06, 0, 1));
          bAg.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          few.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          bOut.setAttribute("opacity", clamp(e * 3 - 1.7, 0, 1));
          n1.setAttribute("opacity", clamp(e * 3.2 - 2.1, 0, 1));
          n2.setAttribute("opacity", clamp(e * 3.4 - 2.6, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline: LOCOMO F1, Mem0 → Memory-R1 ============ */
  step("Headline result (Table 1, LOCOMO). On LLaMA-3.1-8B, F1 rises from Mem0's 30.41 to 45.02 — +48% relative; on Qwen2.5-7B, 22.22 → 37.51 — +69%. Same backbone, same retriever: only the memory agents changed.",
    "LOCOMO F1: LLaMA-8B +48% relative · Qwen2.5-7B +69% · trained on 152 QA pairs, 3-run averages",
    function (g) {
      TX(g, 60, 124, "LOCOMO F1 — same backbone + retriever, different memory system:", { "font-size": 14, fill: C.sub });
      var base = 424, k = 5.0, x, i, bars = [], vals = [], pcts = [];
      var groups = [
        { gx: 130, name: "LLaMA-3.1-8B", pairs: [["Mem0", 30.41, C.dim], ["Memory-R1 (GRPO)", 45.02, C.teal]] },
        { gx: 560, name: "Qwen2.5-7B", pairs: [["Mem0", 22.22, C.dim], ["Memory-R1 (GRPO)", 37.51, C.blue]] }
      ];
      for (i = 0; i < groups.length; i++) {
        TX(g, groups[i].gx + 75, base + 24, groups[i].name, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        for (var j = 0; j < 2; j++) {
          x = groups[i].gx + j * 160;
          var v = groups[i].pairs[j][1], h = v * k, col = groups[i].pairs[j][2];
          var b = S("rect", { x: x, y: base - h, width: 110, height: h, rx: 4, fill: col, opacity: 0.85 }, g);
          var t = TX(g, x + 55, base - h - 10, v.toFixed(2), { "font-size": 20, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
          TX(g, x + 55, base - 10, groups[i].pairs[j][0], { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
          bars.push(b); vals.push(t);
        }
      }
      S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
      var p1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 307, y: 211, width: 76, height: 26, rx: 6, fill: C.bg, opacity: 0.85 }, p1);
      TX(p1, 345, 229, "+48% F1", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var p2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 737, y: 248, width: 76, height: 26, rx: 6, fill: C.bg, opacity: 0.85 }, p2);
      TX(p2, 775, 266, "+69% F1", { "font-size": 14, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      pcts.push(p1, p2);
      return {
        update: function (tt) {
          var e = ease(tt), i;
          for (i = 0; i < bars.length; i++) {
            var o = clamp(e * 3 - i * 0.28, 0, 1);
            bars[i].setAttribute("opacity", 0.85 * o);
            vals[i].setAttribute("opacity", o);
          }
          pcts[0].setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          pcts[1].setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
        }
      };
    });

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("cssText", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:inherit;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;max-width:960px;margin:0 auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Memory-R1 — memory management as RL", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train a memory manager and answerer with one reward: exact match on the frozen answerer's answer.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gg = S("g", { display: "none" }, svg);
      var api = st.build(gg);
      return { st: st, g: gg, api: api };
    });
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "mArr", viewBox: "0 0 8 8", refX: 7, refY: 4, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0,0 L8,4 L0,8 z", fill: C.dim }, mk);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("cssText", "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;");
    var btnCss = "background:#1b2230;color:#c6d0da;border:1px solid #2a3542;border-radius:8px;padding:5px 12px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev"; bPrev.setAttribute("cssText", btnCss);
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.setAttribute("cssText", btnCss);
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶"; bNext.setAttribute("cssText", btnCss);
    var capTx = document.createElement("span");
    capTx.setAttribute("cssText", "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:200px;");
    var indTx = document.createElement("span");
    indTx.setAttribute("cssText", "font-size:13px;color:#66737f;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(svg); root.appendChild(ctl); el.appendChild(root);
    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 1, playing = false, last = 0, holdLeft = 0;
    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (t < 1) { t += dt / DUR; if (t > 1) { t = 1; holdLeft = HOLD; } }
        else if (holdLeft > 0) { holdLeft -= dt; if (holdLeft <= 0 && idx < scenes.length - 1) { idx++; t = 0; } else if (holdLeft <= 0) { playing = false; } }
        else { idx = (idx + 1) % scenes.length; t = 0; }
        render();
      }
      requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; if (playing && t >= 1) { t = 0; holdLeft = 0; } last = 0; render(); };
    if (el._pwaDestroy) el._pwaDestroy();
    el._pwaDestroy = function () { playing = false; };
    render();
    requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();