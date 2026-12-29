/* Conservative Q-Learning for Offline RL (NeurIPS 2020) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/conservative-q-learning-neurips2020.js"></script> */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }  /* shared fade helper: b<=a avoids NaN division */
  function fade(nodes, u, a, b) {
    var v = b <= a ? (u >= a ? 1 : 0) : ease((u - a) / (b - a));
    show(nodes, v);
  }
  function growBars(g, bars, u, a) {
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      if (u > a) { fade([b.rect, b.val], u, a + i * 0.06, a + 0.22 + i * 0.06); b.set((u - a - i * 0.06) / 0.3); }
    }
  }

  /* ---- Scene 1: the three-phase recipe ---- */
  step("One line, three phases: clean a 3-trillion-token corpus, pretrain three sizes, align with SFT plus RLHF.",
    "Qwen Technical Report · arXiv 2309.16609 · Alibaba Group", function (g) {
    var b1 = box(g, 50, 130, 240, 86, "Corpus\nup to 3T tokens\ndedup + quality filters", C.blue, 13.5);
    var b2 = box(g, 360, 130, 240, 86, "Pretrain\nQwen base models\n1.8B / 7B / 14B", C.teal, 13.5);
    var b3 = box(g, 670, 130, 240, 86, "Alignment\nSFT + RLHF\nQwen-Chat", C.orange, 13.5);
    var a1 = arrow(g, 290, 173, 360, 173, C.blue);
    var a2 = arrow(g, 600, 173, 670, 173, C.teal);
    var r1 = box(g, 670, 280, 240, 54, "Qwen-Chat-RLHF", C.orange, 13);
    var a3 = arrow(g, 790, 216, 790, 280, C.orange);
    var c1 = box(g, 250, 280, 180, 54, "Code-Qwen", C.teal, 13);
    var c2 = box(g, 470, 280, 180, 54, "Math-Qwen", C.teal, 13);
    var a4 = arrow(g, 440, 216, 350, 280, C.teal);
    var a5 = arrow(g, 520, 216, 560, 280, C.teal);
    var note = TX(g, 480, 430, "One base family, two aligned chat models, two specialists — all from the same pretrained checkpoints.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (u) {
      fade(b1, u, 0.0, 0.15); fade(a1, u, 0.12, 0.22); fade(b2, u, 0.2, 0.35); fade(a2, u, 0.32, 0.42);
      fade(b3, u, 0.4, 0.55); fade(a3, u, 0.55, 0.62); fade(r1, u, 0.62, 0.72);
      fade(a4, u, 0.7, 0.78); fade(a5, u, 0.72, 0.8); fade(c1, u, 0.78, 0.86); fade(c2, u, 0.82, 0.9); fade(note, u, 0.88, 1.0);
    } };
  });

  /* ---- Scene 2: tokenizer + corpus recipe ---- */
  step("Input side: a 152K BPE vocabulary and a heavily filtered, de-duplicated corpus; the model side stays standard.",
    "Tables 1 and 4 context · Figure 3", function (g) {
    var h1 = TX(g, 250, 118, "Tokenizer", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var t1 = box(g, 60, 140, 160, 50, "cl100k_base init", C.blue, 12.5);
    var t2 = box(g, 260, 140, 170, 50, "retrained BPE", C.blue, 12.5);
    var t3 = box(g, 145, 250, 200, 54, "≈152K vocabulary", C.teal, 14);
    var ta1 = arrow(g, 220, 165, 260, 165, C.blue);
    var ta2 = arrow(g, 345, 190, 250, 250, C.blue);
    var tn1 = TX(g, 250, 370, "Higher compression than XLM-R baselines on", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var tn2 = TX(g, 250, 392, "Chinese, English, code and many languages", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var tn3 = TX(g, 250, 414, "(Fig 3) — more text fits in one token.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var h2 = TX(g, 715, 118, "Corpus recipe", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var r1 = box(g, 520, 140, 390, 46, "exact + fuzzy dedup (MinHash / LSH)", C.orange, 12.5);
    var r2 = box(g, 520, 200, 390, 46, "quality scoring: rules + ML classifiers", C.orange, 12.5);
    var r3 = box(g, 520, 260, 390, 46, "13-gram overlap removal vs benchmarks", C.red, 12.5);
    var r4 = box(g, 520, 320, 390, 46, "natural languages + code, up to 3T tokens", C.blue, 12.5);
    var rn = TX(g, 715, 420, "Contamination control: benchmark texts stripped by 13-gram overlap.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (u) {
      fade(h1, u, 0.0, 0.08); fade(t1, u, 0.05, 0.15); fade(ta1, u, 0.13, 0.2); fade(t2, u, 0.18, 0.28);
      fade(ta2, u, 0.26, 0.34); fade(t3, u, 0.32, 0.42); fade(tn1, u, 0.4, 0.48); fade(tn2, u, 0.46, 0.54); fade(tn3, u, 0.52, 0.6); fade(h2, u, 0.56, 0.64);
      fade(r1, u, 0.5, 0.6); fade(r2, u, 0.58, 0.68); fade(r3, u, 0.66, 0.76); fade(r4, u, 0.74, 0.84); fade(rn, u, 0.85, 1.0);
    } };
  });
  /* ---- Scene 3: three sizes, one architecture (Table 1) ---- */
  step("Three sizes share one design: SwiGLU, RMSNorm, RoPE, QKV bias — and no other biases anywhere (Table 1).",
    "Table 1: model configurations", function (g) {
    var h = TX(g, 480, 122, "Table 1 — configurations", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var c1 = box(g, 80, 150, 220, 150, "Qwen-1.8B\n\nhidden 2048 · layers 24\nheads 16 · 2.2T tokens", C.blue, 13);
    var c2 = box(g, 370, 150, 220, 150, "Qwen-7B\n\nhidden 4096 · layers 32\nheads 32 · 2.4T tokens", C.teal, 13);
    var c3 = box(g, 660, 150, 220, 150, "Qwen-14B\n\nhidden 5120 · layers 40\nheads 40 · 3.0T tokens", C.orange, 13);
    var st = box(g, 80, 340, 800, 56, "Same recipe everywhere: SwiGLU · RMSNorm · RoPE · QKV bias · 4M-token batches · lr 3e-4", C.dim, 13.5);
    var nt = TX(g, 480, 440, "All trained from scratch; token counts grow with model size (Table 1).", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (u) {
      fade(h, u, 0.0, 0.1); fade(c1, u, 0.08, 0.2); fade(c2, u, 0.18, 0.3); fade(c3, u, 0.28, 0.4);
      fade(st, u, 0.45, 0.6); fade(nt, u, 0.65, 0.8);
    } };
  });

  /* ---- Scene 4: training-free context rescue (Table 3) ---- */
  step("Past its 2048-token training length the base model collapses; three training-free fixes bring 16K perplexity home.",
    "Table 3: arXiv perplexity at 16,384 tokens, Qwen-7B (bar height log-scaled)", function (g) {
    var h = TX(g, 480, 122, "Perplexity at 16K context — Qwen-7B, arXiv (Table 3)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var baseY = 420, maxV = Math.log10(3000), maxH = 240;
    function lg(v) { return Math.log10(v); }
    var b0 = bar(g, 110, baseY, 110, C.red, lg(2645.09), maxV, maxH, "2645.09");
    var b1 = bar(g, 310, baseY, 110, C.teal, lg(5.71), maxV, maxH, "5.71");
    var b2 = bar(g, 510, baseY, 110, C.teal, lg(4.62), maxV, maxH, "4.62");
    var b3 = bar(g, 710, baseY, 110, C.teal, lg(4.32), maxV, maxH, "4.32");
    var l0 = TX(g, 165, 444, "base", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var l1 = TX(g, 365, 444, "+ dynamic NTK", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var l2 = TX(g, 565, 444, "+ LogN-scaling", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var l3 = TX(g, 765, 444, "+ window attn", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var nt = TX(g, 480, 478, "Rows are cumulative — the last bar stacks all three techniques. 14B: 3168.35 → 3.42.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var axis = S("line", { x1: 90, y1: baseY, x2: 850, y2: baseY, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    return { update: function (u) {
      fade(h, u, 0.0, 0.08); fade(axis, u, 0.05, 0.12);
      growBars(g, [b0, b1, b2, b3], u, 0.1);
      fade([l0], u, 0.15, 0.25); fade([l1], u, 0.3, 0.4); fade([l2], u, 0.45, 0.55); fade([l3], u, 0.6, 0.7);
      fade(nt, u, 0.75, 0.9);
    } };
  });
  /* ---- Scene 5: alignment pipeline ---- */
  step("SFT on instruction data, then a preference reward model, then PPO with a 0.04 KL leash — that is Qwen-Chat.",
    "Section 3 · Tables 4–5", function (g) {
    var h = TX(g, 480, 122, "Alignment: base → chat", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var p1 = box(g, 60, 150, 230, 96, "SFT\n4,000 steps\npeak lr 2e-6", C.blue, 13.5);
    var p2 = box(g, 365, 150, 230, 96, "Reward model\nPMP + ≈6,600 tags\n1 epoch, lr 3e-6", C.orange, 13.5);
    var p3 = box(g, 670, 150, 230, 96, "PPO\nKL coef 0.04\ntop-p 0.9", C.teal, 13.5);
    var a1 = arrow(g, 290, 198, 365, 198, C.blue);
    var a2 = arrow(g, 595, 198, 670, 198, C.orange);
    var res = box(g, 60, 300, 840, 66, "Aligned Qwen-14B (Table 5): MMLU 64.6 · C-Eval 69.8 · GSM8K 60.1 · HumanEval 43.9", C.dim, 14);
    var nt = TX(g, 480, 420, "PPO's KL penalty keeps the policy near its SFT reference; the paper also reports an", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var nt2 = TX(g, 480, 442, "'alignment tax' — some benchmarks dip after alignment.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (u) {
      fade(h, u, 0.0, 0.08); fade(p1, u, 0.05, 0.17); fade(a1, u, 0.15, 0.23); fade(p2, u, 0.22, 0.34);
      fade(a2, u, 0.32, 0.4); fade(p3, u, 0.4, 0.52); fade(res, u, 0.55, 0.7); fade(nt, u, 0.74, 0.85); fade(nt2, u, 0.8, 0.9);
    } };
  });

  /* ---- Scene 6: Table 2 headline, MMLU ---- */
  step("Headline base result: Qwen-14B tops every previous open 13B-class model on MMLU (Table 2).",
    "Table 2: MMLU accuracy, zero-shot", function (g) {
    var h = TX(g, 480, 122, "MMLU — open models of similar size (Table 2)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var baseY = 430, maxV = 70, maxH = 270;
    var b0 = bar(g, 110, baseY, 110, C.teal, 66.3, maxV, maxH, "66.3");
    var b1 = bar(g, 320, baseY, 110, C.blue, 59.5, maxV, maxH, "59.5");
    var b2 = bar(g, 530, baseY, 110, C.blue, 55.0, maxV, maxH, "55.0");
    var b3 = bar(g, 740, baseY, 110, C.blue, 46.8, maxV, maxH, "46.8");
    var l0 = TX(g, 165, 454, "Qwen-14B", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var l1 = TX(g, 375, 454, "Baichuan2-13B", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var l2 = TX(g, 585, 454, "LLaMA2-13B", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var l3 = TX(g, 795, 454, "LLaMA2-7B", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var nt = TX(g, 480, 484, "Same pattern across the other six benchmarks of Table 2; C-Eval: Qwen-14B 72.1.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var axis = S("line", { x1: 90, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    return { update: function (u) {
      fade(h, u, 0.0, 0.08); fade(axis, u, 0.05, 0.12);
      growBars(g, [b0, b1, b2, b3], u, 0.1);
      fade([l0], u, 0.2, 0.3); fade([l1], u, 0.35, 0.45); fade([l2], u, 0.5, 0.6); fade([l3], u, 0.65, 0.75);
      fade(nt, u, 0.78, 0.92);
    } };
  });

  /* ---- Scene 7: specialists (headline) ---- */
  step("Specialists pay off: 90B code tokens lift HumanEval pass@1 from 43.9 to 66.4; math alignment lifts GSM8K to 69.8.",
    "Tables 5, 10, 12", function (g) {
    var h1 = TX(g, 235, 122, "HumanEval pass@1 (Table 10)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var h2 = TX(g, 715, 122, "GSM8K, greedy (Tables 5, 12)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var div = S("line", { x1: 480, y1: 135, x2: 480, y2: 440, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    var baseY = 430, maxV = 80, maxH = 260;
    var a0 = bar(g, 105, baseY, 110, C.teal, 66.4, maxV, maxH, "66.4");
    var a1 = bar(g, 275, baseY, 110, C.blue, 43.9, maxV, maxH, "43.9");
    var c0 = bar(g, 560, baseY, 110, C.teal, 69.8, maxV, maxH, "69.8");
    var c1 = bar(g, 730, baseY, 110, C.blue, 60.1, maxV, maxH, "60.1");
    var la0 = TX(g, 160, 454, "Code-Qwen-Chat", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var la0b = TX(g, 160, 470, "14B", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var la1 = TX(g, 330, 454, "Qwen-Chat-14B", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var lc0 = TX(g, 615, 454, "Math-Qwen", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var lc0b = TX(g, 615, 470, "Chat 14B", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var lc1 = TX(g, 785, 454, "Qwen-Chat-14B", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var nt = TX(g, 480, 158, "", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (u) {
      fade(h1, u, 0.0, 0.08); fade(h2, u, 0.04, 0.12); fade(div, u, 0.08, 0.15);
      growBars(g, [a0, a1], u, 0.12); growBars(g, [c0, c1], u, 0.3);
      fade([la0, la0b], u, 0.25, 0.35); fade([la1], u, 0.4, 0.5);
      fade([lc0, lc0b], u, 0.55, 0.65); fade([lc1], u, 0.7, 0.8);
    } };
  });  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Qwen Technical Report", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Alibaba's three-phase recipe: up to 3T tokens, 152K BPE vocab, SFT + RLHF · arXiv 2023", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();