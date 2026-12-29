/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  /* ---------- Scene 1: the problem - text-only reasoning slips and learns slowly ---------- */
  step(
    "Text-only RL reasoning: long natural-language derivations, arithmetic done by hand. Every intermediate step is another chance to slip - and the model gets no signal that a step was wrong.",
    "ReTool - Feng et al., ICLR 2026 - stage 1: the problem",
    function (g) {
      var g1 = S("g", {}, g);
      TX(g1, 40, 122, "The question", { "font-size": 14, fill: C.dim });
      var qbox = S("rect", { x: 40, y: 132, width: 260, height: 66, rx: 9, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g1);
      TX(g1, 56, 158, "Q: sum of k^2 for", { "font-size": 14, fill: C.ink });
      TX(g1, 56, 180, "k = 1 ... 40 ?", { "font-size": 14, fill: C.ink });

      TX(g1, 340, 122, "Text rollout (policy = plain LLM)", { "font-size": 14, fill: C.dim });
      var pbox = S("rect", { x: 340, y: 132, width: 540, height: 130, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g1);
      TX(g1, 358, 160, "1 + 4 + 9 + 16 + ...   (long chain, by hand)", { "font-size": 14, fill: C.sub });
      TX(g1, 358, 186, "~10k tokens of natural-language arithmetic...", { "font-size": 14, fill: C.sub });
      var wrong = S("g", {}, g1);
      TX(wrong, 358, 218, "boxed{22100}   <-- mis-added", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(wrong, 700, 218, "[X]", { "font-size": 15, "font-weight": 700, fill: C.red });

      var panel = S("g", {}, g1);
      S("rect", { x: 40, y: 320, width: 880, height: 118, rx: 10, fill: "#182230", stroke: C.orange, "stroke-width": 1.5 }, panel);
      TX(panel, 60, 350, "Text-based RL: every step is text, so slips stay invisible until the final answer.", { "font-size": 15, fill: C.ink });
      TX(panel, 60, 378, "Learns slowly too: over 1000 training steps for only 40.0 / 36.7 on AIME24/25.", { "font-size": 14, fill: C.sub });
      TX(panel, 60, 406, "ReTool's fix: let the model CALL CODE during the rollout - sandbox does the math.", { "font-size": 14, "font-weight": 700, fill: C.teal });

      return {
        update: function (t) {
          fade([g1, pbox, wrong, panel], t);
        }
      };
    }
  );

  /* ---------- Scene 2: cold-start curation - teach the tag protocol before RL ---------- */
  step(
    "Stage 1, cold start: dual-verified long CoT traces are rewritten by a template prompt - manual computation becomes code plus interpreter output - then filtered by format and answer checks. Two epochs of SFT give the policy the tag protocol.",
    "ReTool - stage 2: cold-start SFT on D_CI (2 epochs)",
    function (g) {
      var g1 = S("g", {}, g);
      var b1 = S("g", {}, g1);
      S("rect", { x: 40, y: 140, width: 160, height: 108, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, b1);
      TX(b1, 56, 170, "D_init", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(b1, 56, 196, "long-form CoT", { "font-size": 13, fill: C.sub });
      TX(b1, 56, 216, "traces, dual-", { "font-size": 13, fill: C.sub });
      TX(b1, 56, 234, "verified", { "font-size": 13, fill: C.sub });

      var b2 = S("g", {}, g1);
      S("rect", { x: 252, y: 140, width: 196, height: 108, rx: 10, fill: "#131a22", stroke: C.violet, "stroke-width": 1.5 }, b2);
      TX(b2, 268, 170, "Template rewrite", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(b2, 268, 196, "manual math -> <code>", { "font-size": 13, fill: C.sub });
      TX(b2, 268, 216, "+ <interpreter> output", { "font-size": 13, fill: C.sub });
      TX(b2, 268, 234, "(Fig. 8 prompt)", { "font-size": 12, fill: C.dim });

      var b3 = S("g", {}, g1);
      S("rect", { x: 500, y: 140, width: 160, height: 108, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, b3);
      TX(b3, 516, 170, "Filter", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(b3, 516, 196, "format check:", { "font-size": 13, fill: C.sub });
      TX(b3, 516, 216, "valid tags, code", { "font-size": 13, fill: C.sub });
      TX(b3, 516, 234, "parses?", { "font-size": 13, fill: C.sub });

      var b4 = S("g", {}, g1);
      S("rect", { x: 712, y: 140, width: 168, height: 108, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, b4);
      TX(b4, 728, 170, "D_CI", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(b4, 728, 196, "answer check:", { "font-size": 13, fill: C.sub });
      TX(b4, 728, 216, "boxed answer", { "font-size": 13, fill: C.sub });
      TX(b4, 728, 234, "correct?", { "font-size": 13, fill: C.sub });

      arrow(g1, 204, 194, 248, 194, C.sub);
      arrow(g1, 452, 194, 496, 194, C.sub);
      arrow(g1, 664, 194, 708, 194, C.sub);

      var sft = S("g", {}, g1);
      arrow(g1, 796, 252, 796, 292, C.teal);
      S("rect", { x: 690, y: 296, width: 212, height: 58, rx: 10, fill: "#182230", stroke: C.teal, "stroke-width": 1.5 }, sft);
      TX(sft, 706, 320, "cold-start SFT", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(sft, 706, 342, "2 epochs -> policy pi_theta", { "font-size": 12, fill: C.sub });

      var panel = S("g", {}, g1);
      S("rect", { x: 40, y: 300, width: 560, height: 122, rx: 10, fill: "#182230", stroke: C.orange, "stroke-width": 1.5 }, panel);
      TX(panel, 60, 330, "Why cold-start? RL cannot invent the tag protocol from zero.", { "font-size": 15, fill: C.ink });
      TX(panel, 60, 358, "Rollouts must already contain valid code calls, or the sandbox", { "font-size": 14, fill: C.sub });
      TX(panel, 60, 380, "loop never fires and the outcome reward stays at -1 for everything.", { "font-size": 14, fill: C.sub });

      return { update: function (t) { fade([b1, b2, b3, b4, sft, panel], t); } };
    }
  );  /* ---------- Scene 3: the core - rollout interleaved with a live sandbox ---------- */
  step(
    "The rollout itself: generate text, pause at each </code> trigger, ship the snippet to the async sandbox, and splice the output - result OR error - back into the context inside <interpreter> tags. Feedback is masked from the loss; the KV cache built to the trigger is reused.",
    "ReTool - the core loop: one trajectory [t1 (x) c1 (x) f1 (x) ... (x) o]",
    function (g) {
      var g1 = S("g", {}, g);

      var pol = S("g", {}, g1);
      S("rect", { x: 60, y: 120, width: 220, height: 76, rx: 10, fill: "#182230", stroke: C.blue, "stroke-width": 1.5 }, pol);
      TX(pol, 78, 150, "Policy pi_theta", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(pol, 78, 176, "LLM rollout (16k tokens)", { "font-size": 13, fill: C.sub });

      var s1 = S("rect", { x: 40, y: 264, width: 130, height: 56, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g1);
      TX(g1, 56, 288, "text t1", { "font-size": 14, fill: C.ink });
      TX(g1, 56, 306, "reasoning", { "font-size": 12, fill: C.dim });

      var s2 = S("rect", { x: 196, y: 264, width: 140, height: 56, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, g1);
      TX(g1, 212, 288, "code c1", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(g1, 212, 306, "</code> trigger", { "font-size": 12, fill: C.dim });

      var sbx = S("g", {}, g1);
      S("rect", { x: 196, y: 380, width: 280, height: 72, rx: 10, fill: "#182230", stroke: C.orange, "stroke-width": 1.5 }, sbx);
      TX(sbx, 214, 408, "Code Sandbox", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(sbx, 214, 432, "async pod pool - result or error", { "font-size": 12, fill: C.sub });

      var s3 = S("rect", { x: 362, y: 264, width: 160, height: 56, rx: 8, fill: "#131a22", stroke: C.violet, "stroke-width": 1.5 }, g1);
      TX(g1, 378, 288, "<interpreter> f1", { "font-size": 14, "font-weight": 700, fill: C.violet });
      TX(g1, 378, 306, "back in context", { "font-size": 12, fill: C.dim });

      var s4 = S("rect", { x: 548, y: 264, width: 150, height: 56, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g1);
      TX(g1, 564, 288, "t2, c2, ...", { "font-size": 14, fill: C.ink });
      TX(g1, 564, 306, "loop continues", { "font-size": 12, fill: C.dim });

      var fin = S("rect", { x: 724, y: 264, width: 190, height: 56, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, g1);
      TX(g1, 740, 288, "boxed o", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g1, 740, 306, "final answer", { "font-size": 12, fill: C.dim });

      arrow(g1, 172, 292, 192, 292, C.sub);
      arrow(g1, 266, 324, 266, 376, C.orange);
      arrow(g1, 420, 376, 420, 324, C.violet);
      arrow(g1, 526, 292, 544, 292, C.sub);
      arrow(g1, 702, 292, 720, 292, C.sub);
      arrow(g1, 140, 260, 150, 200, C.blue, "4 4");

      var n1 = S("g", {}, g1);
      TX(n1, 44, 356, "pause at trigger; KV cache kept", { "font-size": 12, fill: C.dim });
      var n2 = S("g", {}, g1);
      TX(n2, 448, 356, "masked from loss", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          fade([pol, s1, s2, sbx, s3, s4, fin], t);
          var a = ease(clamp((t - 0.5) / 0.3, 0, 1));
          n1.setAttribute("opacity", a);
          n2.setAttribute("opacity", a);
        }
      };
    }
  );

  /* ---------- Scene 4: reward and update - two-valued outcome, CI-conditioned PPO ---------- */
  step(
    "Scoring is deliberately dumb: a rule checker compares the boxed answer to the gold one - +1 if equivalent, -1 otherwise (Eq. 2). PPO then updates the CI-conditioned policy ratio, clipped to [1-eps, 1+eps] and weighted by the advantage (Eq. 1).",
    "ReTool - reward + update: no code-quality bonus, KL 0.0",
    function (g) {
      var g1 = S("g", {}, g);

      TX(g1, 60, 128, "Eq. 2 - outcome reward (rule-based)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var a1 = S("rect", { x: 60, y: 142, width: 210, height: 70, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g1);
      TX(g1, 76, 170, "boxed answer  a_hat", { "font-size": 14, fill: C.ink });
      TX(g1, 76, 192, "from the rollout", { "font-size": 12, fill: C.dim });

      var chk = S("rect", { x: 330, y: 142, width: 260, height: 70, rx: 9, fill: "#182230", stroke: C.violet, "stroke-width": 1.5 }, g1);
      TX(g1, 346, 170, "is_equivalent(a_hat, a)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g1, 346, 192, "checker, not a model", { "font-size": 12, fill: C.sub });

      var rp = S("g", {}, g1);
      S("rect", { x: 660, y: 136, width: 120, height: 40, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, rp);
      TX(g1, 682, 162, "+1  correct", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var rn = S("g", {}, g1);
      S("rect", { x: 660, y: 184, width: 120, height: 40, rx: 8, fill: "#131a22", stroke: C.red, "stroke-width": 1.5 }, rn);
      TX(g1, 682, 210, "-1  wrong", { "font-size": 14, "font-weight": 700, fill: C.red });

      arrow(g1, 274, 177, 326, 177, C.sub);
      arrow(g1, 594, 165, 656, 156, C.teal);
      arrow(g1, 594, 190, 656, 204, C.red);

      var pan = S("g", {}, g1);
      S("rect", { x: 40, y: 270, width: 880, height: 176, rx: 10, fill: "#182230", stroke: C.teal, "stroke-width": 1.5 }, pan);
      TX(pan, 60, 300, "Eq. 1 - PPO, but every probability is conditioned on the interpreter:", { "font-size": 15, fill: C.ink });
      TX(pan, 60, 334, "r_t(theta) = pi_theta(o_t | q, o_<t; CI)  /  pi_theta_old(o_t | q, o_<t; CI)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(pan, 60, 362, "clipped to [1-eps, 1+eps], weighted by advantage A_hat  (Eq. 1)", { "font-size": 14, fill: C.sub });
      TX(pan, 60, 392, "KL coeff 0.0  -  AdamW 1e-6  -  mini-batch 512  -  16384 tokens  -  VeRL", { "font-size": 14, fill: C.sub });
      TX(pan, 60, 422, "No executability bonus on purpose: extra shaping invites reward hacking.", { "font-size": 14, "font-weight": 700, fill: C.orange });

      return { update: function (t) { fade([a1, chk, rp, rn, pan], t); } };
    }
  );  /* ---------- Scene 5: behavior evolution - RL changes HOW the model reasons ---------- */
  step(
    "Across the 400 RL steps the behavior shifts everywhere at once: answers get shorter, code becomes the default, code gets longer and earlier, and - with no signal for it - the model starts repairing its own broken snippets.",
    "ReTool - what RL learned besides the score (Section 3.3, Fig. 3)",
    function (g) {
      var g1 = S("g", {}, g);
      var rows = [
        ["response length", "~10k tokens", "~6k  (40% shorter)"],
        ["responses containing code", "low", "~98%"],
        ["average code lines", "1x", "~5x"],
        ["correct-code counts", "~1k", "~5k"]
      ];
      var groups = [];
      for (var i = 0; i < rows.length; i++) {
        var gr = S("g", {}, g1);
        var y = 136 + i * 58;
        TX(gr, 60, y, rows[i][0], { "font-size": 15, fill: C.ink });
        TX(gr, 420, y, rows[i][1], { "font-size": 14, fill: C.dim });
        TX(gr, 620, y, rows[i][2], { "font-size": 15, "font-weight": 700, fill: C.teal });
        groups.push(gr);
      }
      var arr = S("g", {}, g1);
      for (var j = 0; j < rows.length; j++) {
        arrow(arr, 552, 131 + j * 58, 606, 131 + j * 58, C.sub);
      }

      var aha = S("g", {}, g1);
      S("rect", { x: 40, y: 382, width: 880, height: 84, rx: 10, fill: "#182230", stroke: C.violet, "stroke-width": 1.5 }, aha);
      TX(aha, 60, 410, "Emergent 'aha moment' (Fig. 4):  NameError -> \"Oops, the functions need to be defined in the same scope\"", { "font-size": 14, fill: C.ink });
      TX(aha, 60, 436, "-> fixes the snippet -> correct output -> boxed 610.  Self-correction was never rewarded directly.", { "font-size": 14, fill: C.sub });

      return { update: function (t) { fade([groups[0], groups[1], groups[2], groups[3], arr, aha], t); } };
    }
  );

  /* ---------- Scene 6: headline result - bars on AIME 2024 / 2025 ---------- */
  step(
    "The headline: with the interpreter inside the RL rollout, ReTool reaches 67.0 on AIME2024 and 49.3 on AIME2025 in 400 steps - text-based RL with the same cold start needs over 1000 steps and lands far below.",
    "ReTool - headline: AIME24 67.0 vs 40.0, AIME25 49.3 vs 36.7 (pass@1, avg of 32 runs)",
    function (g) {
      var g1 = S("g", {}, g);
      var base = 430, scale = 280 / 75;

      var leg = S("g", {}, g1);
      S("rect", { x: 60, y: 116, width: 16, height: 16, rx: 3, fill: C.teal }, leg);
      TX(leg, 84, 130, "ReTool (CI inside RL)", { "font-size": 14, fill: C.ink });
      S("rect", { x: 280, y: 116, width: 16, height: 16, rx: 3, fill: C.orange }, leg);
      TX(leg, 304, 130, "text-based RL (same cold start)", { "font-size": 14, fill: C.ink });

      var defs = [
        { x: 130, v: 67.0, c: C.teal, lab: "AIME2024", g: 0 },
        { x: 220, v: 40.0, c: C.orange, lab: "", g: 0 },
        { x: 470, v: 49.3, c: C.teal, lab: "AIME2025", g: 1 },
        { x: 560, v: 36.7, c: C.orange, lab: "", g: 1 }
      ];
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < defs.length; i++) {
        var d = defs[i];
        var r = S("rect", { x: d.x, y: base, width: 70, height: 0, rx: 4, fill: d.c }, g1);
        bars.push(r);
        var vt = TX(g1, d.x + 35, base - 8, "", { "font-size": 17, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
        vals.push(vt);
        if (d.lab) {
          var lt = TX(g1, d.x + 35, 458, d.lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
          labs.push(lt);
        }
      }
      S("line", { x1: 100, y1: base, x2: 660, y2: base, stroke: C.line, "stroke-width": 1.5 }, g1);

      var note = S("g", {}, g1);
      S("rect", { x: 700, y: 160, width: 216, height: 168, rx: 10, fill: "#182230", stroke: C.teal, "stroke-width": 1.5 }, note);
      TX(note, 718, 190, "400 RL steps", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(note, 718, 216, "vs over 1000 (text)", { "font-size": 13, fill: C.sub });
      TX(note, 718, 248, "stronger backbone:", { "font-size": 13, fill: C.sub });
      TX(note, 718, 274, "72.5 / 54.3", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(note, 718, 302, "(DeepSeek-R1-Distill)", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          fade([leg, note], t);
          var k = ease(clamp(t / 0.6, 0, 1));
          for (var i = 0; i < defs.length; i++) {
            var h = defs[i].v * scale * k;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vals[i].setAttribute("y", base - h - 8);
            vals[i].textContent = (defs[i].v * k).toFixed(1);
          }
        }
      };
    }
  );  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ReTool: Reinforcement Learning for Strategic Tool Use in LLMs", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Feng et al., ICLR 2026 - call a code interpreter inside RL rollouts; AIME24 67.0 in 400 steps", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
