/* PaperAward animation — PEGASUS: Pre-training with Extracted Gap-sentences (ICML 2020),
   id: pegasus-icml2020.  Engine: vanilla JS + inline SVG, 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }

  /* Scene 1 — token masking vs sentence masking */
  step("Why pre-train with masked sentences? Because the target then has the shape of a summary — document in, summary-like text out.",
    "Section 3: MLM fills words; GSG regenerates whole principal sentences — the target looks like a summary.",
    function (g) {
      TX(g, 40, 128, "Token masking fills words; summarization writes summaries", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var L = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 150, width: 400, height: 170, rx: 8, fill: "#12161c", stroke: C.line, "stroke-width": 1.5 }, L);
      TX(L, 76, 180, "BERT-style MLM", { "font-size": 17, "font-weight": 700, fill: C.sub });
      TX(L, 76, 212, "The council approved the", { "font-size": 14, fill: C.sub });
      S("rect", { x: 258, y: 198, width: 62, height: 20, rx: 4, fill: "none", stroke: C.red, "stroke-width": 1.5 }, L);
      TX(L, 264, 212, "[MASK]", { "font-size": 13, fill: C.red });
      TX(L, 326, 212, "budget", { "font-size": 14, fill: C.sub });
      TX(L, 76, 240, "on Tuesday. → predict the masked tokens", { "font-size": 14, fill: C.dim });
      TX(L, 76, 292, "target = single words", { "font-size": 15, "font-weight": 700, fill: C.red });
      var R = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 150, width: 400, height: 170, rx: 8, fill: "#12161c", stroke: C.teal, "stroke-width": 1.5 }, R);
      TX(R, 516, 180, "GSG — gap-sentence generation", { "font-size": 17, "font-weight": 700, fill: C.teal });
      S("rect", { x: 516, y: 198, width: 66, height: 20, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, R);
      TX(R, 522, 212, "[MASK1]", { "font-size": 13, fill: C.teal });
      TX(R, 588, 212, "debated for three hours.", { "font-size": 14, fill: C.sub });
      TX(R, 516, 240, "target: “Council approved the budget on Tuesday.”", { "font-size": 14, fill: C.sub });
      TX(R, 516, 292, "target = summary-like sequence", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var B = S("g", { opacity: 0 }, g);
      TX(B, 60, 372, "Every unlabeled web document becomes its own summarization example:", { "font-size": 16, fill: C.ink });
      TX(B, 60, 400, "input = document with [MASK1] gaps  ·  target = the removed sentences, concatenated", { "font-size": 15, fill: C.sub });
      TX(B, 60, 440, "pre-training therefore rehearses document → summary on raw corpora", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          L.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          R.setAttribute("opacity", ease(clamp((t - 0.25) / 0.2, 0, 1)));
          B.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 2 — principal sentence selection */
  step("How do gap sentences get picked? Score each sentence by ROUGE-1 overlap with the rest of the document; the top ones are the most principal.",
    "Section 3.1: importance = ROUGE-1 F1 vs the rest of the document; top-m sentences become gap sentences.",
    function (g) {
      TX(g, 40, 128, "Importance = overlap with the rest of the document", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var sents = [
        ["Council approved the budget on Tuesday.", 0.42],
        ["Officials debated for three hours.", 0.11],
        ["Coffee owners complained about parking.", 0.09],
        ["Budget cuts library hours by 10%.", 0.38],
        ["Next session resumes in September.", 0.12],
        ["Refreshments will be provided.", 0.31]
      ];
      var chips = S("g", {}, g);
      var bars = [], tags = [];
      for (var i = 0; i < sents.length; i++) {
        var y = 150 + i * 42;
        S("rect", { x: 60, y: y, width: 520, height: 32, rx: 5, fill: "#12161c", stroke: C.line, "stroke-width": 1 }, chips);
        TX(chips, 72, y + 21, "s" + (i + 1) + "  " + sents[i][0], { "font-size": 13, fill: C.sub });
        var gap = (i === 0 || i === 3);
        if (gap) S("rect", { x: 58, y: y - 2, width: 524, height: 36, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, chips);
        bars.push(S("rect", { x: 620, y: y + 6, width: 0, height: 20, rx: 3, fill: gap ? C.teal : C.dim, opacity: 0.9 }, g));
        tags.push(TX(g, 620 + sents[i][1] * 380 + 8, y + 21, sents[i][1].toFixed(2), { "font-size": 13, fill: C.sub, opacity: 0 }));
      }
      TX(g, 620, 142, "ROUGE-1 F1 vs rest", { "font-size": 13, fill: C.dim });
      var lead = S("g", { opacity: 0 }, g);
      S("rect", { x: 54, y: 144, width: 532, height: 80, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, lead);
      TX(lead, 920, 424, "Lead = first m", { "font-size": 13, fill: C.orange, "text-anchor": "end" });
      var gapTag = S("g", { opacity: 0 }, g);
      TX(gapTag, 920, 448, "teal = Ind-Orig top-m", { "font-size": 13, fill: C.teal, "text-anchor": "end" });
      var f = S("g", { opacity: 0 }, g);
      TX(f, 60, 430, "sᵢ = rouge(xᵢ, D  ∖  {x})", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(f, 60, 458, "independent (Ind) or greedy (Seq); n-grams counted Orig or as a set (Uniq)", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var u = ease(clamp((t - 0.1 - i * 0.06) / 0.15, 0, 1));
            bars[i].setAttribute("width", sents[i][1] * 380 * u);
            tags[i].setAttribute("opacity", u);
          }
          lead.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          gapTag.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          f.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 3 — sequential greedy selection */
  step("Sequential selection scores each candidate against the already-selected set, so the gaps cover the document instead of repeating one fact.",
    "Algorithm 1: each step adds the sentence maximizing ROUGE between S and the remainder.",
    function (g) {
      TX(g, 40, 128, "Greedy sequential selection (Algorithm 1)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rows = [
        ["1", "S = ∅", "score every xᵢ ∉ S alone", "pick x₁"],
        ["2", "S = {x₁}", "score vs D ∖ (S ∪ {x})", "pick x₄"],
        ["3", "S = {x₁, x₄}", "score vs remainder", "pick x₂"]
      ];
      var gs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 62;
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: y - 22, width: 460, height: 46, rx: 6, fill: "#12161c", stroke: C.line, "stroke-width": 1 }, r);
        TX(r, 76, y + 6, "step " + rows[i][0] + "   " + rows[i][1], { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(r, 250, y + 6, rows[i][2], { "font-size": 13, fill: C.sub });
        TX(r, 470, y + 6, rows[i][3], { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
        gs.push(r);
      }
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 140, width: 340, height: 150, rx: 8, fill: "#12161c", stroke: C.line, "stroke-width": 1.5 }, card);
      TX(card, 576, 170, "Ind vs Seq", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(card, 576, 202, "Ind: score alone —", { "font-size": 14, fill: C.sub });
      TX(card, 576, 224, "can pick 3 copies of one fact", { "font-size": 14, fill: C.red });
      TX(card, 576, 252, "Seq: score vs S ∪ remainder —", { "font-size": 14, fill: C.sub });
      TX(card, 576, 274, "gaps cover the document", { "font-size": 14, fill: C.teal });
      var f = S("g", { opacity: 0 }, g);
      TX(f, 60, 360, "sᵢ := rouge(S ∪ {x}, D ∖ (S ∪ {x})),   k := argmax sᵢ,   S := S ∪ {x}", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(f, 60, 396, "Ablation winner is still Ind-Orig (Seq-Uniq second) — both beat Random and Lead.", { "font-size": 14, fill: C.dim });
      TX(f, 60, 430, "Orig counts n-grams as written · Uniq as a set — four principal variants.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease(clamp((t - 0.1 - i * 0.15) / 0.15, 0, 1)));
          card.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          f.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 4 — GSR sweep */
  step("How many sentences to mask? Every dataset peaks below a 50% gap ratio — too many gaps and the input loses its context.",
    "Figure 4b: best GSR — 15% CNN/DM, 30% XSum/TIFU, 45% WikiHow; 30% chosen for scaling up.",
    function (g) {
      TX(g, 40, 128, "Mask less than half: every dataset peaks below 50%", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("line", { x1: 120, y1: 420, x2: 800, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 420, x2: 120, y2: 170, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 786, 448, "GSR", { "font-size": 14, fill: C.dim });
      TX(g, 96, 178, "ROUGE", { "font-size": 14, fill: C.dim });
      var ticks = [[168, "15%"], [314, "30%"], [460, "45%"], [610, "60%"], [752, "75%"]];
      for (var ti = 0; ti < ticks.length; ti++) TX(g, ticks[ti][0], 444, ticks[ti][1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var paths = [
        ["M 120 330 L 168 230 L 314 300 L 460 350 L 610 390 L 752 410", C.teal, "CNN/DailyMail", 180],
        ["M 120 350 L 168 320 L 314 240 L 460 290 L 610 350 L 752 400", C.blue, "XSum", 204],
        ["M 120 380 L 168 350 L 314 260 L 460 320 L 610 380 L 752 420", C.purple, "Reddit TIFU", 228],
        ["M 120 390 L 168 360 L 314 330 L 460 250 L 610 330 L 752 400", C.orange, "WikiHow", 252]
      ];
      var curves = [];
      for (var pi = 0; pi < paths.length; pi++) {
        curves.push(S("path", { d: paths[pi][0], fill: "none", stroke: paths[pi][1], "stroke-width": 2.5, "stroke-dasharray": 900, "stroke-dashoffset": 900 }, g));
      }
      var leg = S("g", { opacity: 0 }, g);
      for (var li = 0; li < paths.length; li++) {
        S("rect", { x: 680, y: paths[li][3] - 12, width: 18, height: 6, rx: 3, fill: paths[li][1] }, leg);
        TX(leg, 706, paths[li][3], paths[li][2], { "font-size": 13, fill: C.sub });
      }
      var half = S("g", { opacity: 0 }, g);
      S("line", { x1: 509, y1: 200, x2: 509, y2: 420, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, half);
      TX(half, 509, 192, "50%", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var v = S("g", { opacity: 0 }, g);
      TX(v, 120, 474, "Ind-Orig wins the objective race; MLM alone is significantly worse.", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < curves.length; i++) {
            var u = ease(clamp((t - 0.05 - i * 0.12) / 0.3, 0, 1));
            curves[i].setAttribute("stroke-dashoffset", 900 * (1 - u));
          }
          leg.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          half.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          v.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 5 — low-resource fine-tuning */
  step("With the objective aligned, fine-tuning needs almost no supervision: 100 examples already match a fully-trained baseline.",
    "Figure 6, Section 6.3: zero-shot 13.28 vs GPT-2 8.27 on CNN/DailyMail; 1000 examples beat prior SOTA.",
    function (g) {
      TX(g, 40, 128, "A pre-trained model needs almost no supervision", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("line", { x1: 120, y1: 420, x2: 800, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 420, x2: 120, y2: 170, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 700, 470, "# supervised examples", { "font-size": 13, fill: C.dim });
      var xs = [160, 280, 400, 520, 640, 760];
      var xl = ["0", "10", "100", "1k", "10k", "full"];
      for (var xi = 0; xi < xs.length; xi++) TX(g, xs[xi], 444, xl[xi], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ys = [287, 260, 240, 227, 212, 205];
      var base = S("g", { opacity: 0 }, g);
      S("line", { x1: 120, y1: 270, x2: 800, y2: 270, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, base);
      TX(base, 795, 262, "Transformer_BASE trained on full data (R2 15.03)", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var d = "M " + xs[0] + " " + ys[0];
      for (var di = 1; di < xs.length; di++) d += " L " + xs[di] + " " + ys[di];
      var curve = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-dasharray": 800, "stroke-dashoffset": 800 }, g);
      var dots = S("g", { opacity: 0 }, g);
      for (var pi2 = 0; pi2 < xs.length; pi2++) S("circle", { cx: xs[pi2], cy: ys[pi2], r: 4.5, fill: C.teal }, dots);
      var an = S("g", { opacity: 0 }, g);
      TX(an, 420, 320, "100 examples ≈ full-data baseline on 8/12 datasets", { "font-size": 15, fill: C.ink });
      TX(an, 420, 348, "1000 examples beat previous SOTA on 6/12", { "font-size": 15, fill: C.orange });
      TX(an, 420, 376, "small datasets gain the most: R2 nearly ×3 on AESLC, ×5 on Reddit TIFU", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          base.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          curve.setAttribute("stroke-dashoffset", 800 * (1 - ease(clamp((t - 0.15) / 0.4, 0, 1))));
          dots.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          an.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 6 — headline */
  step("One objective, one corpus, twelve datasets: task-aligned pre-training turned summarization into a transfer problem.",
    "PEGASUS (ICML 2020) · Zhang, Zhao, Saleh, Liu · github.com/google-research/pegasus",
    function (g) {
      TX(g, 40, 128, "One pre-training, twelve datasets, human raters", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rows = [
        [C.teal, "SOTA ROUGE on all 12 datasets — Table 1, HugeNews-pretrained LARGE"],
        [C.blue, "Principal > Lead / Random · GSR below 50% · Unigram 96k — Figures 4-5"],
        [C.orange, "100 examples ≈ full-data baseline · 1k beat prior SOTA — Figure 6"],
        [C.purple, "Human parity on XSum, CNN/DailyMail, Reddit TIFU — Table 3"],
        [C.teal, "568M params · 500k steps · batch 8192 · HugeNews 1.5B articles"]
      ];
      var gs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 176 + i * 54;
        var r = S("g", { opacity: 0 }, g);
        S("circle", { cx: 68, cy: y - 5, r: 6, fill: rows[i][0] }, r);
        TX(r, 92, y, rows[i][1], { "font-size": 16, fill: C.ink });
        gs.push(r);
      }
      var tail = S("g", { opacity: 0 }, g);
      TX(tail, 60, 462, "Code and checkpoints released — the go-to summarization pre-training for years.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease(clamp((t - 0.05 - i * 0.12) / 0.15, 0, 1)));
          tail.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PEGASUS: Pre-training with Extracted Gap-sentences", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gap-sentence generation: mask principal sentences, regenerate them as one pseudo-summary.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();
