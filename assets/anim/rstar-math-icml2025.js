/*
 * PaperAward animation - rStar-Math: Small LLMs Can Master Math Reasoning
 * with Self-Evolved Deep Thinking (Guan et al., ICML 2025, arXiv 2501.04519)
 * Host contract: window.PaperAnim.mount(containerEl)
 */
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 - System 1 vs System 2 ============ */
  step("rStar-Math starts from a split in how LLMs do math. System 1 (chain-of-thought) generates one fast pass: if a step goes wrong, the error compounds and the answer is wrong. System 2 is slow and deliberate - search over many partial solutions with a process reward model, backtrack from dead ends, and verify. The paper builds System 2 reasoning for a 7B model with no human-annotated solutions.",
    "Sec 1: fast but error-prone vs slow, deliberate search with a process reward model",
    function (g) {
      var els = [];
      /* left: System 1 */
      els.push(TX(g, 24, 122, "System 1: one-pass chain-of-thought", { "font-size": 15, "font-weight": 700, fill: C.red }));
      var boxes = ["problem", "step 1", "step 2  (wrong!)", "answer"];
      for (var i = 0; i < boxes.length; i++) {
        var y = 140 + i * 58;
        var isBad = (i === 2);
        els.push(S("rect", { x: 40, y: y, width: 170, height: 34, rx: 6, fill: "none", stroke: isBad ? C.red : C.line, "stroke-dasharray": isBad ? "4 3" : "none" }, g));
        els.push(TX(g, 54, y + 22, boxes[i], { "font-size": 13.5, fill: isBad ? C.red : C.sub }));
        if (i < boxes.length - 1) els.push.apply(els, ARW(g, 125, y + 34, 125, y + 54, C.dim, false));
      }
      els.push(TX(g, 226, 305, "error compounds", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 226, 325, "no recovery, no check", { "font-size": 13, fill: C.dim }));

      /* right: System 2 */
      els.push(TX(g, 470, 122, "System 2: MCTS + process reward model", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      var root = { x: 640, y: 150 }, kids = [{ x: 550, y: 225 }, { x: 730, y: 225 }], gk = [{ x: 500, y: 300 }, { x: 600, y: 300 }, { x: 730, y: 300 }];
      els.push(S("circle", { cx: root.x, cy: root.y, r: 11, fill: "none", stroke: C.sub }, g));
      var kk;
      for (kk = 0; kk < kids.length; kk++) {
        els.push.apply(els, ARW(g, root.x, root.y + 11, kids[kk].x, kids[kk].y - 11, C.dim, true));
        els.push(S("circle", { cx: kids[kk].x, cy: kids[kk].y, r: 11, fill: "none", stroke: kk ? C.red : C.teal }, g));
      }
      for (kk = 0; kk < gk.length; kk++) {
        var par = gk[kk].x < 660 ? kids[0] : kids[1];
        els.push.apply(els, ARW(g, par.x, par.y + 11, gk[kk].x, gk[kk].y - 11, C.dim, true));
        els.push(S("circle", { cx: gk[kk].x, cy: gk[kk].y, r: 11, fill: kk === 2 ? "none" : C.teal, stroke: kk === 2 ? C.red : C.teal, opacity: kk === 2 ? 1 : 0.85 }, g));
      }
      els.push(TX(g, 500, 336, "backtrack", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 660, 260, "PPM scores every", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 660, 278, "partial solution", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 470, 372, "explore, prune dead ends, keep the best path", { "font-size": 13, fill: C.sub }));

      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 2 - code-augmented MCTS ============ */
  step("Each node is a partial chain-of-thought step. rStar-Math generates 32 candidates per step, runs 4 rollouts per node to the terminal, and the process reward model (PPM) guides selection via UCT: Q(s) + c*sqrt(ln N_parent(s) / N(s)). Steps that make Python execution fail are dropped; when a rollout ends, the answer is checked and the whole trajectory is annotated with a terminal reward of +1 or -1, which flows back up the tree.",
    "Sec 3.2, Eq 1-2: MCTS with terminal-guided annotation and code verification",
    function (g) {
      var els = [];
      /* tree */
      var root = { x: 300, y: 140 };
      var l2 = [{ x: 180, y: 225 }, { x: 300, y: 225 }, { x: 420, y: 225 }];
      var l3 = [{ x: 120, y: 310 }, { x: 240, y: 310 }, { x: 420, y: 310 }, { x: 510, y: 310 }];
      els.push(S("circle", { cx: root.x, cy: root.y, r: 12, fill: "none", stroke: C.sub }, g));
      els.push(TX(g, 300, 118, "problem x", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      var kk, ok = [false, true, true];
      for (kk = 0; kk < l2.length; kk++) {
        els.push.apply(els, ARW(g, root.x, root.y + 12, l2[kk].x, l2[kk].y - 12, ok[kk] ? C.teal : C.dim, true));
        els.push(S("circle", { cx: l2[kk].x, cy: l2[kk].y, r: 12, fill: ok[kk] ? C.teal : "none", stroke: ok[kk] ? C.teal : C.dim, opacity: 0.9 }, g));
      }
      for (kk = 0; kk < l3.length; kk++) {
        var par = l3[kk].x < 300 ? l2[0] : (l3[kk].x < 380 ? l2[1] : l2[2]);
        var good = kk !== 3;
        els.push.apply(els, ARW(g, par.x, par.y + 12, l3[kk].x, l3[kk].y - 12, good ? C.teal : C.red, true));
        els.push(S("circle", { cx: l3[kk].x, cy: l3[kk].y, r: 12, fill: good ? C.teal : "none", stroke: good ? C.teal : C.red, opacity: 0.9 }, g));
        els.push(TX(g, l3[kk].x, l3[kk].y + 30, good ? "+1" : "-1", { "font-size": 14, "font-weight": 700, fill: good ? C.teal : C.red, "text-anchor": "middle" }));
      }
      els.push(TX(g, 120, 366, "terminal rewards flow back up the tree (Eq 2)", { "font-size": 13, fill: C.sub }));

      /* right: pipeline */
      var rx = 600;
      els.push(TX(g, rx, 130, "per node, per step", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(S("rect", { x: rx, y: 146, width: 330, height: 40, rx: 6, fill: "none", stroke: C.line }, g));
      els.push(TX(g, rx + 12, 171, "sample 32 candidate steps", { "font-size": 13.5, fill: C.sub }));
      els.push.apply(els, ARW(g, rx + 165, 186, rx + 165, 204, C.dim, false));
      els.push(S("rect", { x: rx, y: 206, width: 330, height: 40, rx: 6, fill: "none", stroke: C.line }, g));
      els.push(TX(g, rx + 12, 231, "run python - crash? drop that step", { "font-size": 13.5, fill: C.sub }));
      els.push.apply(els, ARW(g, rx + 165, 246, rx + 165, 264, C.dim, false));
      els.push(S("rect", { x: rx, y: 266, width: 330, height: 40, rx: 6, fill: "none", stroke: C.teal }, g));
      els.push(TX(g, rx + 12, 291, "4 rollouts -> check answer -> +/-1", { "font-size": 13.5, fill: C.teal }));
      els.push(TX(g, rx, 340, "UCT(s) = Q(s) + c*sqrt(ln N_parent(s) / N(s))", { "font-size": 14.5, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, rx, 366, "balance exploring new steps vs exploiting good ones", { "font-size": 13, fill: C.dim }));

      var ctr = makeCounters(g, [
        { x: 220, c: C.orange, label: "candidate steps / step" },
        { x: 520, c: C.blue, label: "rollouts per node" },
        { x: 800, c: C.teal, label: "terminal reward" }
      ]);
      ctr.set(["32", "4", "+1 / -1"]);
      return { update: function (t) { stagger(els, t); ctr.hide(ease(t)); } };
    });
  /* ============ scene 3 - training the PPM ============ */
  step("MCTS needs a process reward model, and human step-level labels do not scale. rStar-Math trains a PPM - the policy model plus a scalar head (linear layer + tanh, output in [-1,1]) - on preferences, not absolute scores. From the Q-values collected during search, it takes the 2 highest-Q correct steps and the 2 lowest-Q incorrect steps that share the same prefix, and trains a Bradley-Terry ranking loss so preferred steps score higher. Ablation: swapping the ORM for this PPM lifts MATH from 82.6 to 89.4.",
    "Sec 3.3, Eq 4: pairwise Bradley-Terry ranking loss on Q-valued preference pairs",
    function (g) {
      var els = [];
      /* left: Q-valued tree */
      els.push(TX(g, 24, 122, "MCTS collects Q-values per step", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var nodes = [
        { x: 150, y: 175, q: "0.62", c: C.teal },
        { x: 80, y: 255, q: "-0.35", c: C.red },
        { x: 220, y: 255, q: "-0.22", c: C.red },
        { x: 300, y: 255, q: "0.70", c: C.teal }
      ];
      var kk;
      for (kk = 0; kk < nodes.length; kk++) {
        if (kk > 0) els.push.apply(els, ARW(g, 150, 190, nodes[kk].x, nodes[kk].y - 14, C.dim, true));
        els.push(S("circle", { cx: nodes[kk].x, cy: nodes[kk].y, r: 26, fill: "none", stroke: nodes[kk].c, opacity: 0.9 }, g));
        els.push(TX(g, nodes[kk].x, nodes[kk].y + 5, nodes[kk].q, { "font-size": 13.5, "font-weight": 700, fill: nodes[kk].c, "text-anchor": "middle" }));
      }
      els.push(TX(g, 330, 200, "same prefix,", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 330, 218, "different Q", { "font-size": 13, fill: C.dim }));

      /* middle: preference pairs */
      els.push(TX(g, 24, 320, "pairs from the same prefix", { "font-size": 14, "font-weight": 700, fill: C.sub }));
      els.push(S("rect", { x: 24, y: 336, width: 200, height: 34, rx: 6, fill: "none", stroke: C.teal }, g));
      els.push(TX(g, 36, 358, "pos: top-2 Q, correct", { "font-size": 13, fill: C.teal }));
      els.push(S("rect", { x: 240, y: 336, width: 200, height: 34, rx: 6, fill: "none", stroke: C.red }, g));
      els.push(TX(g, 252, 358, "neg: bottom-2 Q, wrong", { "font-size": 13, fill: C.red }));
      els.push.apply(els, ARW(g, 440, 353, 500, 353, C.orange, false));

      /* right: PPM + loss */
      els.push(S("rect", { x: 506, y: 300, width: 200, height: 106, rx: 8, fill: "none", stroke: C.orange }, g));
      els.push(TX(g, 520, 328, "PPM", { "font-size": 16, "font-weight": 800, fill: C.orange }));
      els.push(TX(g, 520, 352, "policy model", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 372, "+ scalar head", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 520, 392, "tanh -> [-1, 1]", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 506, 150, "L = -log sigmoid( PPM(pos) - PPM(neg) )", { "font-size": 15.5, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 506, 180, "Bradley-Terry ranking loss (Eq 4)", { "font-size": 13.5, fill: C.dim }));
      els.push(TX(g, 506, 220, "Q-values rank good vs bad, but not", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 506, 240, "best vs second-best - preferences", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 506, 260, "sharpen the ordering", { "font-size": 13.5, fill: C.sub }));

      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 4 - four rounds of self-evolution ============ */
  step("The policy model bootstraps itself with zero human solutions. From 747k competition-style problems, round 1 uses terminal-guided MCTS rollouts; each round trains the next PPM on the previous round's search, then searches again. Round by round on MATH (Qwen2.5-Math-7B): 58.8 base, 75.2, 86.6, 87.0, 89.4 - passing GPT-4o (76.6) already at round 2. Solution coverage of the hardest problems grows from 60.2% to 90.25%.",
    "Tables 2, 6: MATH 58.8 -> 89.4 over 4 rounds; coverage 60.17% -> 90.25%",
    function (g) {
      var rows = [
        { lab: "base model", v: 58.8, col: C.dim },
        { lab: "round 1", v: 75.2, col: C.blue },
        { lab: "round 2", v: 86.6, col: C.blue },
        { lab: "round 3", v: 87.0, dis: "87.0", col: C.blue },
        { lab: "round 4 (final)", v: 89.4, col: C.teal },
        { lab: "GPT-4o (ref)", v: 76.6, col: C.orange }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 210, 140 + i * 44, 400, rows[i], 3.6, rows[i].col));
      }
      var gx = 210 + 12 + 76.6 * 3.6;
      S("line", { x1: gx, y1: 118, x2: gx, y2: 380, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0.55 }, g);
      var note = TX(g, 210 + 12 + 76.6 * 3.6 + 8, 132, "GPT-4o", { "font-size": 12.5, fill: C.orange });
      var els = [];
      for (i = 0; i < bars.length; i++) {
        (function (b, k) {
          els.push(function (t) { b.set(clamp(t * 1.3 - k * 0.12, 0, 1)); });
        })(bars[i], i);
      }
      var ctr = makeCounters(g, [
        { x: 655, c: C.blue, label: "training problems" },
        { x: 850, c: C.teal, label: "coverage, hardest set" }
      ]);
      ctr.set(["747k", "90.25%"]);
      return {
        update: function (t) {
          for (var j = 0; j < els.length; j++) els[j](t);
          note.setAttribute("opacity", ease(t));
          ctr.hide(ease(t));
        }
      };
    });

  /* ============ scene 5 - headline result ============ */
  step("The headline: rStar-Math (Qwen2.5-Math-7B + 64 trajectories) scores 90.0% on MATH - matching o1-mini (90.0) and beating o1-preview (85.5), with a policy model 10x smaller. On AIME 2024 it solves 53.3% (8 of 15 problems; the 8 misses are mostly geometry). Its 7B PPM guides the search better than a 72B outcome-reward model with Best-of-N (85.8).",
    "Table 5: MATH pass@1 - rStar-Math64 ties o1-mini using a 7B policy model",
    function (g) {
      var rows = [
        { lab: "Qwen2.5-Math-7B (base)", v: 58.8, col: C.dim },
        { lab: "o1-preview", v: 85.5, col: C.blue },
        { lab: "o1-mini", v: 90.0, dis: "90.0", col: C.blue },
        { lab: "rStar-Math64 (7B)", v: 90.0, dis: "90.0", col: C.teal }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 330, 150 + i * 48, 500, rows[i], 5.4, rows[i].col));
      }
      var els = [];
      for (i = 0; i < bars.length; i++) {
        (function (b, k) {
          els.push(function (t) { b.set(clamp(t * 1.3 - k * 0.14, 0, 1)); });
        })(bars[i], i);
      }
      var facts = [
        ["AIME 2024: 53.3% (8 / 15 solved)", C.sub],
        ["beats Qwen2.5-Math-72B + 72B ORM Best-of-N (85.8)", C.sub],
        ["a 7B PPM steers search better than a 72B ORM", C.sub]
      ];
      var fe = [];
      for (i = 0; i < facts.length; i++) fe.push(TX(g, 24, 350 + i * 22, facts[i][0], { "font-size": 13.5, fill: facts[i][1] }));
      els.push(function (t) { stagger(fe, t); });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "MATH pass@1" },
        { x: 420, c: C.orange, label: "AIME 2024" },
        { x: 620, c: C.blue, label: "policy params" }
      ]);
      ctr.set(["90.0", "53.3", "7B"]);
      return {
        update: function (t) {
          for (var j = 0; j < els.length; j++) els[j](t);
          ctr.hide(ease(t));
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "rStar-Math: Self-Evolved Deep Thinking", {
      "font-size": 28, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Guan et al. (ICML 2025) - a 7B model self-evolves MCTS + process reward to reach 89.4% MATH", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
