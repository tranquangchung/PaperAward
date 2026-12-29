/* Llama 2 (arXiv 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/llama2-arxiv2023.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ================= scene 1: the recipe pipeline ================= */
  step("The recipe: pretrain, SFT, two reward models, iterative RLHF, evaluate, release.",
    "Six stages, every hyperparameter published — that transparency was the contribution.",
    function (g) {
      var boxes = [
        { x: 40,  w: 175, t1: "Pretrain", t2: "2T tokens · 4k ctx", c: C.blue },
        { x: 255, w: 160, t1: "SFT", t2: "27,540 demos", c: C.blue },
        { x: 455, w: 230, t1: "RLHF (PPO)", t2: "iterative V1 → V5", c: C.orange },
        { x: 725, w: 195, t1: "Release", t2: "7B · 13B · 70B open", c: C.teal }
      ];
      var parts = [];
      var i, b, rect;
      for (i = 0; i < boxes.length; i++) {
        b = boxes[i];
        var gg = S("g", {}, g);
        rect = S("rect", { x: b.x, y: 170, width: b.w, height: 88, rx: 12, fill: "#151b23", stroke: b.c, "stroke-width": 2 }, gg);
        TX(gg, b.x + b.w / 2, 205, b.t1, { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.ink });
        TX(gg, b.x + b.w / 2, 231, b.t2, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        parts.push(gg);
      }
      /* arrows between main boxes */
      var arrows = [];
      var pts = [[215, 255], [415, 455], [685, 725]];
      for (i = 0; i < pts.length; i++) {
        var ag = S("g", {}, g);
        S("line", { x1: pts[i][0] + 6, y1: 214, x2: pts[i][1] - 10, y2: 214, stroke: C.dim, "stroke-width": 2 }, ag);
        S("polygon", { points: (pts[i][1] - 2) + ",214 " + (pts[i][1] - 12) + ",208 " + (pts[i][1] - 12) + ",220", fill: C.dim }, ag);
        arrows.push(ag);
      }
      /* two reward models feeding RLHF */
      var rms = [];
      var rmd = [
        { x: 470, y: 320, t: "Helpfulness RM", c: C.teal },
        { x: 585, y: 320, t: "Safety RM", c: C.red }
      ];
      for (i = 0; i < rmd.length; i++) {
        var rg = S("g", {}, g);
        S("rect", { x: rmd[i].x, y: rmd[i].y, width: 100, height: 52, rx: 10, fill: "#151b23", stroke: rmd[i].c, "stroke-width": 1.5 }, rg);
        TX(rg, rmd[i].x + 50, rmd[i].y + 22, rmd[i].t.split(" ")[0], { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: rmd[i].c });
        TX(rg, rmd[i].x + 50, rmd[i].y + 40, rmd[i].t.split(" ")[1], { "text-anchor": "middle", "font-size": 12, fill: C.sub });
        S("line", { x1: rmd[i].x + 50, y1: 320, x2: 570, y2: 262, stroke: rmd[i].c, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, rg);
        rms.push(rg);
      }
      TX(g, 40, 140, "One pipeline, four sizes, fully documented:", { "font-size": 17, fill: C.sub });
      /* preference data note */
      var note = S("g", {}, g);
      TX(note, 40, 430, "2,919,326 human preference comparisons train both reward models (Eq. 1-2).", { "font-size": 14, fill: C.dim });
      TX(note, 40, 456, "PPO maximizes piecewise reward minus a KL penalty to the SFT model (Eq. 3-4).", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var k;
          for (k = 0; k < boxes.length; k++) {
            var f = ease(clamp((t - 0.04 * k) * 5, 0, 1));
            parts[k].setAttribute("opacity", f);
          }
          for (k = 0; k < arrows.length; k++) {
            arrows[k].setAttribute("opacity", ease(clamp((t - 0.05 - 0.05 * k) * 5, 0, 1)));
          }
          for (k = 0; k < rms.length; k++) {
            rms[k].setAttribute("opacity", ease(clamp((t - 0.35 - 0.15 * k) * 4, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.6) * 3.5, 0, 1)));
        }
      };
    });

  /* ================= scene 2: pretraining scale ================= */
  step("Pretraining doubles what Llama 1 had: 2.0T tokens and 4,096-token context.",
    "RMSNorm pre-norm, AdamW cosine schedule, 4M-token global batch — Table 1.",
    function (g) {
      var base = 430, scale = 140; /* px per trillion tokens */
      var bars = [
        { x: 100, lab: "Llama 1 7B/13B", v: 1.0, ctx: "2,048", c: C.dim },
        { x: 300, lab: "Llama 1 33B/65B", v: 1.4, ctx: "2,048", c: C.dim },
        { x: 500, lab: "Llama 2 7B/13B", v: 2.0, ctx: "4,096", c: C.blue },
        { x: 700, lab: "Llama 2 34B/70B", v: 2.0, ctx: "4,096 · GQA", c: C.teal }
      ];
      var rects = [], labs = [], vals = [];
      var i;
      TX(g, 40, 150, "Training tokens (trillions)", { "font-size": 15, fill: C.dim });
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < bars.length; i++) {
        var b = bars[i];
        rects.push(S("rect", { x: b.x, y: base, width: 120, height: 0, rx: 6, fill: b.c }, g));
        labs.push(TX(g, b.x + 60, base + 26, b.lab, { "text-anchor": "middle", "font-size": 13, fill: C.sub }));
        vals.push(TX(g, b.x + 60, base - 10, "", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      /* context length chips */
      var chips = [];
      for (i = 0; i < bars.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: bars[i].x, y: 190, width: 120, height: 30, rx: 15, fill: "#151b23", stroke: bars[i].c, "stroke-width": 1 }, cg);
        TX(cg, bars[i].x + 60, 210, bars[i].ctx, { "text-anchor": "middle", "font-size": 12, fill: C.ink });
        chips.push(cg);
      }
      TX(g, 40, 260, "Context 2k → 4k unlocks long docs:", { "font-size": 15, fill: C.sub });
      var ct = S("g", { opacity: 0 }, g);
      TX(ct, 40, 288, "NarrativeQA F1: 0.21 → 17.26    Qasper: 0.71 → 18.52", { "font-size": 14, fill: C.dim });
      TX(ct, 40, 312, "General tasks flat: HellaSwag 75.1 → 74.8 (Tables 16-17)", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var k, f;
          for (k = 0; k < bars.length; k++) {
            f = ease(clamp((t - 0.06 * k) * 4, 0, 1));
            rects[k].setAttribute("height", bars[k].v * scale * f);
            rects[k].setAttribute("y", base - bars[k].v * scale * f);
            vals[k].setAttribute("opacity", f);
            vals[k].setAttribute("y", base - bars[k].v * scale * f - 10);
            vals[k].textContent = bars[k].v.toFixed(1) + "T";
            chips[k].setAttribute("opacity", ease(clamp((t - 0.4 - 0.08 * k) * 4, 0, 1)));
          }
          ct.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)));
        }
      };
    });

  /* ================= scene 3: GQA vs MHA ================= */
  step("GQA shares key/value heads across query groups: same quality, far cheaper serving.",
    "Table 18: quality flat vs MHA; 8×80GiB A100s serve GQA where MHA runs out of memory.",
    function (g) {
      function headPanel(gg, px, title, kvCount, color, note1, note2) {
        TX(gg, px + 150, 140, title, { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.ink });
        var qy = 190, ky = 290, vy = 360, i;
        for (i = 0; i < 8; i++) {
          S("circle", { cx: px + 24 + i * 36, cy: qy, r: 13, fill: "none", stroke: C.blue, "stroke-width": 2 }, gg);
          TX(gg, px + 24 + i * 36, qy + 4, "q", { "text-anchor": "middle", "font-size": 11, fill: C.blue });
        }
        TX(gg, px - 20, qy + 4, "Q", { "font-size": 13, fill: C.dim });
        for (i = 0; i < kvCount; i++) {
          var cx = px + 24 + i * (8 / kvCount) * 36 + ((8 / kvCount) - 1) * 18;
          S("circle", { cx: cx, cy: ky, r: 14, fill: "none", stroke: color, "stroke-width": 2 }, gg);
          TX(gg, cx, ky + 4, "k", { "text-anchor": "middle", "font-size": 11, fill: color });
          S("circle", { cx: cx, cy: vy, r: 14, fill: "none", stroke: color, "stroke-width": 2 }, gg);
          TX(gg, cx, vy + 4, "v", { "text-anchor": "middle", "font-size": 11, fill: color });
          for (var q = 0; q < 8 / kvCount; q++) {
            var qx = px + 24 + i * (8 / kvCount) * 36 + q * 36;
            S("line", { x1: qx, y1: qy + 13, x2: cx, y2: ky - 14, stroke: C.dim, "stroke-width": 1, opacity: 0.55 }, gg);
          }
        }
        TX(gg, px - 20, ky + 4, "K/V", { "font-size": 13, fill: C.dim });
        TX(gg, px + 150, 405, note1, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        TX(gg, px + 150, 427, note2, { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      }
      var L = S("g", {}, g);
      headPanel(L, 40, "MHA: 8 K/V heads", 8, C.orange, "KV cache grows with every head", "batch 1024 @ 256 ctx: OOM");
      var R = S("g", {}, g);
      headPanel(R, 500, "GQA: 2 shared K/V heads", 2, C.teal, "8 Q heads grouped onto 2 K/V", "serves fine on 8×80GiB A100");
      S("line", { x1: 470, y1: 130, x2: 470, y2: 440, stroke: C.line, "stroke-width": 1 }, g);
      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 445, width: 360, height: 34, rx: 10, fill: "#151b23", stroke: C.line }, res);
      TX(res, 480, 467, "Quality stays: HellaSwag 75.1 vs 75.4, GSM8K 4.9 vs 5.3", { "text-anchor": "middle", "font-size": 13.5, fill: C.ink });
      return {
        update: function (t) {
          L.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
          R.setAttribute("opacity", ease(clamp((t - 0.25) * 4, 0, 1)));
          res.setAttribute("opacity", ease(clamp((t - 0.6) * 3.5, 0, 1)));
        }
      };
    });

  /* ================= scene 4: two reward models, piecewise rule ================= */
  step("Two reward models score each response; a piecewise rule picks helpfulness or safety.",
    "2.9M+ preference pairs; safety wins when is_safety(p) or the safety score is under 0.15.",
    function (g) {
      /* prompt */
      var pg = S("g", {}, g);
      S("rect", { x: 40, y: 170, width: 210, height: 90, rx: 12, fill: "#151b23", stroke: C.line, "stroke-width": 1.5 }, pg);
      TX(pg, 60, 202, "prompt p", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(pg, 60, 226, "response y from policy", { "font-size": 13, fill: C.sub });
      TX(pg, 60, 246, "Llama 2-Chat π_RL", { "font-size": 13, fill: C.dim });
      /* RM boxes */
      var rmh = S("g", {}, g);
      S("rect", { x: 340, y: 130, width: 220, height: 74, rx: 12, fill: "#151b23", stroke: C.teal, "stroke-width": 2 }, rmh);
      TX(rmh, 450, 160, "Helpfulness RM  r_h", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(rmh, 450, 184, "trained on helpfulness picks", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      var rms = S("g", {}, g);
      S("rect", { x: 340, y: 240, width: 220, height: 74, rx: 12, fill: "#151b23", stroke: C.red, "stroke-width": 2 }, rms);
      TX(rms, 450, 270, "Safety RM  r_s", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.red });
      TX(rms, 450, 294, "trained on safety picks", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      /* arrows prompt -> RMs */
      var ar = S("g", {}, g);
      S("line", { x1: 250, y1: 195, x2: 334, y2: 172, stroke: C.dim, "stroke-width": 1.5 }, ar);
      S("line", { x1: 250, y1: 230, x2: 334, y2: 272, stroke: C.dim, "stroke-width": 1.5 }, ar);
      /* example scores */
      var sc = S("g", { opacity: 0 }, g);
      TX(sc, 610, 160, "r_h = 0.82", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(sc, 610, 270, "r_s = 0.11", { "font-size": 16, "font-weight": 700, fill: C.red });
      S("line", { x1: 560, y1: 167, x2: 600, y2: 167, stroke: C.teal, "stroke-width": 1.5 }, sc);
      S("line", { x1: 560, y1: 277, x2: 600, y2: 277, stroke: C.red, "stroke-width": 1.5 }, sc);
      /* piecewise rule box */
      var rule = S("g", { opacity: 0 }, g);
      S("rect", { x: 340, y: 350, width: 480, height: 66, rx: 12, fill: "#151b23", stroke: C.orange, "stroke-width": 1.5 }, rule);
      TX(rule, 580, 377, "R_c = r_h,   or  r_s   if is_safety(p) or r_s < 0.15", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.ink });
      TX(rule, 580, 402, "here r_s = 0.11 < 0.15 → the safety score is used", { "text-anchor": "middle", "font-size": 13, fill: C.orange });
      S("line", { x1: 450, y1: 314, x2: 500, y2: 346, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, rule);
      /* final objective */
      var fin = S("g", { opacity: 0 }, g);
      TX(fin, 40, 455, "RLHF then whitens R_c and maximizes it minus β·KL(π‖π_SFT), iterated V1→V5.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          pg.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
          rmh.setAttribute("opacity", ease(clamp((t - 0.12) * 4, 0, 1)));
          rms.setAttribute("opacity", ease(clamp((t - 0.22) * 4, 0, 1)));
          ar.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)));
          sc.setAttribute("opacity", ease(clamp((t - 0.42) * 4, 0, 1)));
          rule.setAttribute("opacity", ease(clamp((t - 0.55) * 3.5, 0, 1)));
          fin.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)));
        }
      };
    });

  /* ================= scene 5: rejection sampling + distillation ================= */
  step("Rejection sampling: sample many candidates from the 70B model, keep the best, distill down.",
    "Best-of-K by the reward model, then fine-tune 7B/13B/34B on the winners — no extra labels.",
    function (g) {
      TX(g, 40, 135, "Prompt: \u201cWrite a poem about the sea.\u201d  Sample K = 6 candidates from Llama 2-Chat 70B:", { "font-size": 15.5, fill: C.sub });
      var cands = [];
      var scores = [0.62, 0.91, 0.47, 0.73, 0.55, 0.38];
      var i;
      for (i = 0; i < scores.length; i++) {
        var cx = 60 + i * 145;
        var best = scores[i] === 0.91;
        var cg = S("g", {}, g);
        S("rect", { x: cx, y: 165, width: 120, height: 150, rx: 10, fill: "#151b23", stroke: best ? C.teal : C.line, "stroke-width": best ? 2.5 : 1 }, cg);
        TX(cg, cx + 60, 192, "y" + (i + 1), { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.ink });
        S("rect", { x: cx + 34, y: 285, width: 26, height: 0, rx: 3, fill: best ? C.teal : C.dim }, cg);
        var stx = TX(cg, cx + 60, 306, "", { "text-anchor": "middle", "font-size": 13, fill: best ? C.teal : C.sub });
        cands.push({ g: cg, best: best, bar: cg.querySelectorAll("rect")[1], stx: stx, score: scores[i] });
        if (best) TX(cg, cx + 60, 152, "keep \u2605", { "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: C.teal });
      }
      var flow = S("g", { opacity: 0 }, g);
      S("rect", { x: 240, y: 360, width: 480, height: 52, rx: 12, fill: "#151b23", stroke: C.blue, "stroke-width": 1.5 }, flow);
      TX(flow, 480, 392, "Fine-tune smaller models on the kept (prompt, best) pairs", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      var dist = S("g", { opacity: 0 }, g);
      var sizes = ["7B", "13B", "34B"];
      for (i = 0; i < 3; i++) {
        var bx = 300 + i * 130;
        S("rect", { x: bx, y: 432, width: 96, height: 34, rx: 17, fill: "#151b23", stroke: C.teal, "stroke-width": 1.5 }, dist);
        TX(dist, bx + 48, 454, "Llama 2 " + sizes[i], { "text-anchor": "middle", "font-size": 13, fill: C.teal });
        S("line", { x1: bx + 48, y1: 412, x2: bx + 48, y2: 430, stroke: C.dim, "stroke-width": 1.5 }, dist);
      }
      return {
        update: function (t) {
          var k, f;
          for (k = 0; k < cands.length; k++) {
            f = ease(clamp((t - 0.05 * k) * 4, 0, 1));
            cands[k].g.setAttribute("opacity", f);
            cands[k].bar.setAttribute("height", Math.max(0.01, (cands[k].score - 0.2) * 130 * f));
            cands[k].bar.setAttribute("y", 285 - (cands[k].score - 0.2) * 130 * f);
            cands[k].stx.textContent = "score " + cands[k].score.toFixed(2);
            cands[k].stx.setAttribute("opacity", f);
          }
          flow.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)));
          dist.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)));
        }
      };
    });

  /* ================= scene 6: headline result ================= */
  step("The headline: 70B Chat beats its own base model for helpfulness and ties ChatGPT in human evals.",
    "4,000+ human prompts: Llama 2-Chat 70B wins 36% / ties 31.5% vs gpt-3.5-turbo-0301 — open weights.",
    function (g) {
      var panels = [
        { x: 40, t: "Human preference vs ChatGPT", c: C.teal,
          big: "36% win + 31.5% tie", lines: ["4,000+ prompts, 3 raters each", "vs ChatGPT gpt-3.5-turbo-0301", ">75% win vs Vicuna-33B / Falcon-40B"] },
        { x: 350, t: "Benchmarks (70B)", c: C.blue,
          big: "MMLU 68.9", lines: ["GPT-3.5: 70.0 MMLU, 57.1 GSM8K", "Llama 2 70B: 56.8 GSM8K, 68.9 MMLU", "Code: HumanEval pass@1 29.9"] },
        { x: 660, t: "Safety", c: C.red,
          big: "≈ or < baselines", lines: ["violation rate ~ on ~2,000 prompts", "safety RLHF works without hurting", "helpfulness much (Table 19-20)"] }
      ];
      var parts = [];
      var i, j;
      for (i = 0; i < panels.length; i++) {
        var p = panels[i];
        var pg = S("g", {}, g);
        S("rect", { x: p.x, y: 140, width: 260, height: 250, rx: 14, fill: "#151b23", stroke: p.c, "stroke-width": 2 }, pg);
        TX(pg, p.x + 130, 176, p.t, { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: p.c });
        TX(pg, p.x + 130, 222, p.big, { "text-anchor": "middle", "font-size": i === 0 ? 17 : 21, "font-weight": 800, fill: C.ink });
        S("line", { x1: p.x + 30, y1: 245, x2: p.x + 230, y2: 245, stroke: C.line }, pg);
        for (j = 0; j < p.lines.length; j++) {
          TX(pg, p.x + 130, 275 + j * 34, p.lines[j], { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        }
        parts.push(pg);
      }
      var kick = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 425, width: 780, height: 46, rx: 23, fill: "#12251f", stroke: C.teal, "stroke-width": 1.5 }, kick);
      TX(kick, 480, 454, "First frontier-class chat model with open weights and a published safety process", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          for (var k = 0; k < parts.length; k++) {
            parts[k].setAttribute("opacity", ease(clamp((t - 0.1 * k) * 4, 0, 1)));
          }
          kick.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
        }
      };
    });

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
    TX(svg, 40, 54, "Llama 2: the open chat recipe", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Meta 2023: 2T-token pretraining, 27,540 SFT demos, iterative RLHF with two reward models.",
      { "font-size": 17, fill: C.sub });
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