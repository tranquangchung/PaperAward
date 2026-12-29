/* assets/anim/deepseek-r1-arxiv2025.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/deepseek-r1-arxiv2025.js"></script>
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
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
  /* ================= scene 1 — rule rewards on a sampled group ================= */
  step(
    "One prompt, G sampled answers, each scored by a cheap rule: correct boxed answer and right format → r=1, else 0. This group of 4 earns 1, 1, 1, 0. The verifier is the reward — no neural reward model, no human labels.",
    "G=4 answers per prompt, scored by a rule: accuracy + format, nothing learned, nothing hacked",
    function (g) {
      var i;
      TX(g, 60, 120, "PROMPT", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      TX(g, 130, 120, "If 3x + 7 = 22, what is x?", { "font-size": 17, fill: C.ink });
      TX(g, 60, 148, "the policy samples G=4 answers (each with its own <think> trace)", { "font-size": 13, fill: C.dim });
      var rows = [
        { cot: "o1:  3x = 22 − 7 = 15   →   x = 5", ok: true },
        { cot: "o2:  subtract 7, divide by 3  →  x = 5", ok: true },
        { cot: "o3:  x = (22 − 7)/3 = 5", ok: true },
        { cot: "o4:  x = 22 + 7 = 29   →   x ≈ 9.7", ok: false }
      ];
      var rowEls = [];
      for (i = 0; i < rows.length; i++) {
        var y = 182 + i * 40;
        var rg = S("g", { opacity: 0 }, g);
        TX(rg, 60, y, rows[i].cot, { "font-size": 16, fill: C.ink });
        var bx = 560;
        S("rect", { x: bx, y: y - 20, width: 68, height: 28, rx: 7,
          fill: rows[i].ok ? "rgba(45,212,167,.15)" : "rgba(244,88,122,.15)",
          stroke: rows[i].ok ? C.teal : C.red }, rg);
        TX(rg, bx + 34, y, rows[i].ok ? "✓ ok" : "✗ wrong", {
          "font-size": 14, fill: rows[i].ok ? C.teal : C.red, "text-anchor": "middle", "font-weight": 700
        });
        var badge = TX(rg, 700, y + 4, "r = " + (rows[i].ok ? 1 : 0), {
          "font-size": 20, fill: rows[i].ok ? C.teal : C.red, "font-weight": 800
        });
        rowEls.push(rg);
      }
      TX(g, 60, 352, "rule:  r = 1  only if the boxed answer is correct AND the format holds  —  r = 0 otherwise", { "font-size": 15, fill: C.sub });
      TX(g, 60, 380, "cheap, unhackable by design — neural reward models, by contrast, got hacked at scale", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "group mean reward" },
        { x: 480, c: C.orange, label: "answers sampled per prompt" },
        { x: 800, c: C.gray, label: "neural reward models used" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rowEls.length; i++) {
            var a = clamp((e - 0.08 - i * 0.16) * 4, 0, 1);
            rowEls[i].setAttribute("opacity", a);
            rowEls[i].setAttribute("transform", "translate(" + ((1 - a) * 24) + ",0)");
          }
          ctr.set([e > 0.75 ? "0.75" : "—", e > 0.5 ? "4" : "—", e > 0.9 ? "0" : "—"]);
        }
      };
    });

  /* ================= scene 2 — GRPO: the group is the baseline ================= */
  step(
    "GRPO drops PPO's value network: standardize each reward inside its own group. r=[1,1,1,0] → mean 0.75, std 0.43 → advantages +0.58, +0.58, +0.58, −1.73. The wrong answer's big negative push is exactly the learning signal.",
    "A_i = (r_i − mean)/std over the group — no critic, no value model, just group arithmetic",
    function (g) {
      var i;
      /* PPO vs GRPO strip */
      S("rect", { x: 60, y: 104, width: 400, height: 44, rx: 9, fill: "#121a24", stroke: C.line }, g);
      TX(g, 76, 132, "PPO:  actor + critic + reward model + ref", { "font-size": 15, fill: C.sub });
      S("rect", { x: 500, y: 104, width: 400, height: 44, rx: 9, fill: "rgba(45,212,167,.10)", stroke: C.teal }, g);
      TX(g, 516, 132, "GRPO:  actor + rule reward  (critic removed)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      /* rewards */
      TX(g, 60, 186, "GROUP REWARDS", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      var rs = [1, 1, 1, 0];
      for (i = 0; i < 4; i++) {
        S("rect", { x: 60 + i * 62, y: 198, width: 48, height: 34, rx: 7,
          fill: rs[i] ? "rgba(45,212,167,.15)" : "rgba(244,88,122,.15)",
          stroke: rs[i] ? C.teal : C.red }, g);
        TX(g, 84 + i * 62, 221, "r=" + rs[i], {
          "font-size": 15, fill: rs[i] ? C.teal : C.red, "text-anchor": "middle", "font-weight": 700
        });
      }
      TX(g, 60, 262, "mean = (1+1+1+0)/4 = 0.75      std ≈ 0.43", { "font-size": 15, fill: C.sub });
      TX(g, 60, 296, "A_i = (r_i − mean) / std", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      /* advantage bars, baseline y=330, 58px per unit */
      var base = 330, adv = [0.58, 0.58, 0.58, -1.73];
      S("line", { x1: 560, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 566, base - 8, "0", { "font-size": 12, fill: C.dim });
      var bars = [];
      for (i = 0; i < 4; i++) {
        var h = Math.abs(adv[i]) * 58;
        var by = adv[i] >= 0 ? base - h : base;
        var b = S("rect", { x: 590 + i * 70, y: by, width: 40, height: 0, rx: 4,
          fill: adv[i] >= 0 ? C.teal : C.red }, g);
        var vlbl = TX(g, 610 + i * 70, adv[i] >= 0 ? base - h - 8 : base + h + 18,
          adv[i] > 0 ? "+0.58" : "−1.73",
          { "font-size": 13, fill: adv[i] >= 0 ? C.teal : C.red, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        bars.push({ b: b, h: h, pos: adv[i] >= 0, v: vlbl });
      }
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "group mean μ" },
        { x: 420, c: C.orange, label: "group std σ" },
        { x: 680, c: C.gray, label: "critic networks kept" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var a = clamp((e - 0.3 - i * 0.1) * 4, 0, 1);
            var h = bars[i].h * a;
            bars[i].b.setAttribute("height", h);
            bars[i].b.setAttribute("y", bars[i].pos ? base - h : base);
            bars[i].v.setAttribute("opacity", a);
          }
          ctr.set([e > 0.2 ? "0.75" : "—", e > 0.35 ? "0.43" : "—", e > 0.5 ? "0" : "—"]);
        }
      };
    });
  /* ================= scene 3 — R1-Zero: reasoning emerges from pure RL ================= */
  step(
    "No SFT, no reward model — just GRPO on the base model. AIME 2024 pass@1 climbs from 15.6 to 77.9, and self-consistency voting reaches 86.7. Response lengths grow to thousands of tokens as reflection appears — the famous “Wait, wait. Wait.” aha moment.",
    "R1-Zero: 15.6 → 77.9 pass@1 on AIME 2024 in pure RL; 86.7 with majority voting",
    function (g) {
      var i;
      /* chart panel */
      S("rect", { x: 60, y: 112, width: 420, height: 300, rx: 10, fill: "#121a24", stroke: C.line }, g);
      var L = 100, R = 450, T = 150, B = 380;
      S("line", { x1: L, y1: T, x2: L, y2: B, stroke: C.gray, "stroke-width": 1.5 }, g);
      S("line", { x1: L, y1: B, x2: R, y2: B, stroke: C.gray, "stroke-width": 1.5 }, g);
      TX(g, L, 136, "AIME 2024 pass@1 (%)", { "font-size": 14, fill: C.sub });
      TX(g, R - 110, B + 22, "RL training steps →", { "font-size": 13, fill: C.dim });
      function Y(v) { return B - (v / 100) * (B - T - 20); }
      function X(s) { return L + (s / 100) * (R - L - 16); }
      var pts = [[0, 15.6], [15, 19], [25, 17], [40, 32], [50, 30], [62, 48], [70, 46], [80, 63], [88, 70], [100, 77.9]];
      var d = "M " + X(pts[0][0]) + " " + Y(pts[0][1]);
      for (i = 1; i < pts.length; i++) d += " L " + X(pts[i][0]) + " " + Y(pts[i][1]);
      var clip = S("clipPath", { id: "r1clip" }, g);
      var clipR = S("rect", { x: L - 4, y: T - 10, width: 0, height: B - T + 20 }, clip);
      var curve = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3, "clip-path": "url(#r1clip)" }, g);
      /* consensus dashed line at 86.7 */
      var cons = S("line", { x1: L, y1: Y(86.7), x2: R - 16, y2: Y(86.7), stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var consTx = TX(g, L + 8, Y(86.7) - 8, "86.7 with self-consistency voting", { "font-size": 13, fill: C.purple, opacity: 0 });
      var s0 = TX(g, X(0) + 6, Y(15.6) + 20, "15.6 at step 0", { "font-size": 13, fill: C.sub, opacity: 0 });
      var s1 = TX(g, X(100) - 78, Y(77.9) + 8, "77.9", { "font-size": 16, fill: C.teal, "font-weight": 800, opacity: 0 });
      /* aha panel */
      S("rect", { x: 510, y: 112, width: 390, height: 300, rx: 10, fill: "#121a24", stroke: C.line }, g);
      TX(g, 530, 140, "AN “AHA MOMENT” FROM TRAINING", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      var quote = TX(g, 530, 176, "“Wait, wait. Wait. That’s an aha", { "font-size": 18, fill: C.ink, "font-style": "italic" });
      TX(g, 530, 202, "moment I can flag here.”", { "font-size": 18, fill: C.ink, "font-style": "italic" });
      var notes = [
        "the model re-reads its own steps mid-solution",
        "responses grow to thousands of tokens:",
        "reflection, backtracking, verification — all",
        "emergent, none of it supervised or scripted"
      ];
      var noteEls = [];
      for (i = 0; i < notes.length; i++)
        noteEls.push(TX(g, 530, 246 + i * 26, notes[i], { "font-size": 14, fill: C.sub, opacity: 0 }));
      var ctr = makeCounters(g, [
        { x: 160, c: C.sub, label: "AIME pass@1 at start" },
        { x: 480, c: C.teal, label: "AIME pass@1 after RL" },
        { x: 800, c: C.purple, label: "with self-consistency" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          clipR.setAttribute("width", e * (R - L + 10));
          s0.setAttribute("opacity", clamp(e * 4, 0, 1));
          s1.setAttribute("opacity", clamp((e - 0.7) * 5, 0, 1));
          var c = clamp((e - 0.75) * 4, 0, 1);
          cons.setAttribute("opacity", c);
          consTx.setAttribute("opacity", c);
          for (var i = 0; i < noteEls.length; i++)
            noteEls[i].setAttribute("opacity", clamp((e - 0.35 - i * 0.12) * 4, 0, 1));
          ctr.set([e > 0.15 ? "15.6" : "—", e > 0.7 ? "77.9" : "—", e > 0.85 ? "86.7" : "—"]);
        }
      };
    });

  /* ================= scene 4 — the R1 pipeline, four stages ================= */
  step(
    "R1 fixes R1-Zero's unreadable, language-mixed outputs without losing the reasoning: cold-start SFT, then GRPO on reasoning, then rejection sampling + SFT over reasoning and non-reasoning data, then a final preference-reward RL round for helpfulness and safety.",
    "four stages: cold-start SFT → reasoning RL → rejection-sampling SFT → preference RL",
    function (g) {
      var i;
      TX(g, 60, 122, "WHY NOT JUST R1-ZERO?", { "font-size": 13, fill: C.red, "font-weight": 700 });
      TX(g, 60, 148, "R1-Zero reasons well but is unreadable and mixes English with Chinese.", { "font-size": 15, fill: C.sub });
      var stages = [
        { t: "1 · COLD-START SFT", d: ["thousands of long-CoT", "samples, readable and", "human-aligned"], c: C.blue },
        { t: "2 · REASONING RL", d: ["GRPO with rule rewards;", "accuracy + format,", "language consistency"], c: C.teal },
        { t: "3 · REJECT + SFT", d: ["rejection sampling from", "stage-2 checkpoint; SFT on", "reasoning + non-reasoning"], c: C.orange },
        { t: "4 · PREFERENCE RL", d: ["secondary RL round with", "reward models: helpfulness,", "harmlessness, refinement"], c: C.purple }
      ];
      var chipEls = [];
      for (i = 0; i < 4; i++) {
        var x = 60 + i * 218;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 180, width: 196, height: 130, rx: 10, fill: "#121a24", stroke: stages[i].c }, cg);
        TX(cg, x + 14, 208, stages[i].t, { "font-size": 14, fill: stages[i].c, "font-weight": 800 });
        for (var j = 0; j < stages[i].d.length; j++)
          TX(cg, x + 14, 236 + j * 22, stages[i].d[j], { "font-size": 12.5, fill: C.sub });
        chipEls.push(cg);
        if (i < 3) {
          var a = arrow(g, x + 198, 245, x + 216, 245, C.dim);
          chipEls.push({ setAttribute: function (k, v) { a[0].setAttribute(k, v); a[1].setAttribute(k, v); } });
        }
      }
      TX(g, 60, 350, "output:  DeepSeek-R1 — strong reasoning that reads well, stays in one language, and is safe to use", { "font-size": 15, fill: C.ink });
      TX(g, 60, 378, "the reasoning comes from rule-based RL; the polish comes from SFT and preference data", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "pipeline stages" },
        { x: 480, c: C.teal, label: "RL rounds" },
        { x: 800, c: C.orange, label: "cold-start samples" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < chipEls.length; i++) {
            var a = clamp((e - i * 0.16) * 4, 0, 1);
            chipEls[i].setAttribute("opacity", a);
          }
          ctr.set([e > 0.3 ? "4" : "—", e > 0.45 ? "2" : "—", e > 0.6 ? "1000s" : "—"]);
        }
      };
    });
  /* ================= scene 5 — headline: distillation beats closed models ================= */
  step(
    "Distilling R1's reasoning traces into small open models transfers the gains: Distill-Qwen-32B hits 72.6 on AIME 2024, while the 1.5B student (28.9) already beats GPT-4o (9.3) and Claude-3.5-Sonnet (16.0) — for a fraction of the cost.",
    "Table 15: distilled 1.5B beats GPT-4o and Claude-3.5-Sonnet on AIME 2024; 32B hits 72.6",
    function (g) {
      var i;
      TX(g, 60, 122, "AIME 2024 · pass@1", { "font-size": 14, fill: C.sub, "font-weight": 700 });
      var rows = [
        { n: "GPT-4o-0513", v: "9.3", w: 9.3 * 7.2, c: C.gray },
        { n: "Claude-3.5-Sonnet-1022", v: "16.0", w: 16 * 7.2, c: C.gray },
        { n: "R1-Distill-Qwen-1.5B", v: "28.9", w: 28.9 * 7.2, c: C.blue },
        { n: "R1-Distill-Qwen-32B", v: "72.6", w: 72.6 * 7.2, c: C.teal }
      ];
      var X0 = 300;
      var bars = [];
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 60;
        TX(g, 60, y + 24, rows[i].n, { "font-size": 15, fill: C.ink });
        S("rect", { x: X0, y: y, width: 620, height: 34, rx: 6, fill: "#161e28" }, g);
        var b = S("rect", { x: X0, y: y, width: 0, height: 34, rx: 6, fill: rows[i].c }, g);
        var v = TX(g, X0 + 10, y + 24, "", { "font-size": 16, fill: C.ink, "font-weight": 800 });
        bars.push({ b: b, v: v, w: rows[i].w, s: rows[i].v });
      }
      TX(g, 60, 396, "distillation of R1's traces into open weights — a 1.5B student out-reasons frontier closed models at math", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "Distill-32B on AIME 2024" },
        { x: 480, c: C.gray, label: "GPT-4o-0513 on AIME 2024" },
        { x: 800, c: C.blue, label: "Distill-1.5B on AIME 2024" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var a = clamp((e - 0.1 - i * 0.14) * 3.5, 0, 1);
            var w = bars[i].w * a;
            bars[i].b.setAttribute("width", w);
            bars[i].v.setAttribute("x", X0 + w + 10);
            bars[i].v.textContent = a >= 1 ? bars[i].s : "";
          }
          ctr.set([e > 0.65 ? "72.6" : "—", e > 0.3 ? "9.3" : "—", e > 0.5 ? "28.9" : "—"]);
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
    TX(svg, 40, 54, "DEEPSEEK-R1: REASONING EMERGES FROM RULE-BASED RL", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "GRPO + rule rewards, no value model: R1-Zero climbs AIME 15.6 → 77.9 in pure RL", { "font-size": 16, fill: C.sub });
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