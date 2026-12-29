/* minigpt4-iclr2024.js — animation for "MiniGPT-4: Enhancing Vision-Language Understanding
   with Advanced Large Language Models" — Zhu, Chen, Shen, Li, Elhoseiny — ICLR 2024
   (arXiv 2304.10592). 6 scenes: the question -> architecture -> two-stage training ->
   same eyes different brain -> ablations -> headline results. Engine from perceptual-losses. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — the question ================= */
  step("Step 1: GPT-4 describes images in detail, explains memes, and writes websites from sketches — but its recipe is secret. Open models with the same idea (Kosmos-1, BLIP-2 with Flan-T5 XXL) never showed these abilities. The paper's hypothesis: the magic is not a monolithic multimodal model — it is visual features aligned to an ADVANCED LLM.",
    "The question: where do GPT-4's multimodal abilities live?",
    function (g) {
      TX(g, 40, 124, "GPT-4 does it — nobody knows how. Open models try — and fail.", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left card: GPT-4 (closed) */
      S("rect", { x: 46, y: 150, width: 400, height: 210, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 62, 180, "GPT-4 · CLOSED · RECIPE UNKNOWN", { "font-size": 13, "font-weight": 800, fill: C.purple });
      var abil = ["detailed image description", "website from a hand sketch", "explains memes / humor", "recipes from food photos"];
      for (var i = 0; i < abil.length; i++) TX(g, 62, 214 + i * 28, "✓  " + abil[i], { "font-size": 13, fill: C.ink });
      /* right card: open models */
      S("rect", { x: 470, y: 150, width: 444, height: 210, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 486, 180, "OPEN VLMs · WEAKER LLM · SAME ABILITIES MISSING", { "font-size": 13, "font-weight": 800, fill: C.red });
      TX(g, 486, 212, "Kosmos-1, BLIP-2 (Flan-T5 XXL):", { "font-size": 13, fill: C.sub });
      TX(g, 486, 240, "✗  flat one-line captions", { "font-size": 13, fill: C.sub });
      TX(g, 486, 268, "✗  '<unk>' streams on creative tasks", { "font-size": 13, fill: C.sub });
      TX(g, 486, 296, "✗  no meme humor, no website code", { "font-size": 13, fill: C.sub });
      /* hypothesis banner */
      S("rect", { x: 46, y: 384, width: 868, height: 56, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 66, 408, "HYPOTHESIS (tested by MiniGPT-4):", { "font-size": 13.5, "font-weight": 800, fill: C.teal });
      TX(g, 66, 428, "GPT-4's multimodal skills = visual features properly aligned to a strong LLM. Nothing more.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    });

  /* ================= Scene 2 — architecture ================= */
  step("Step 2: The architecture is three frozen blocks and one trainable one: BLIP-2's ViT-G/14 + Q-Former encode the image, a SINGLE linear layer maps the visual features into Vicuna's word-embedding space, and frozen Vicuna reads them as a soft prompt at the <Img> slot. Everything the model knows about images must pass through that one bridge.",
    "Architecture: frozen eyes, frozen brain, one learned bridge",
    function (g) {
      TX(g, 40, 124, "One linear layer bridges two frozen giants", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var by = 170, bh = 78;
      /* image */
      S("rect", { x: 46, y: by, width: 118, height: bh, rx: 8, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 70, by + 34, "image", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      TX(g, 62, by + 58, "(flamingo logo)", { "font-size": 11, fill: C.dim });
      /* vision module */
      S("rect", { x: 212, y: by, width: 218, height: bh, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 228, by + 30, "ViT-G/14 + Q-Former", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      TX(g, 228, by + 54, "FROZEN ❄  (from BLIP-2)", { "font-size": 11.5, fill: C.sub });
      /* linear layer */
      S("rect", { x: 478, y: by - 10, width: 168, height: bh + 20, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 494, by + 26, "Linear Layer", { "font-size": 14, "font-weight": 800, fill: C.orange });
      TX(g, 494, by + 50, "TRAINABLE —", { "font-size": 11.5, fill: C.orange, "font-weight": 700 });
      TX(g, 494, by + 68, "the ONLY part", { "font-size": 11.5, fill: C.orange, "font-weight": 700 });
      /* LLM */
      S("rect", { x: 694, y: by, width: 220, height: bh, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 710, by + 30, "Vicuna (LLaMA)", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      TX(g, 710, by + 54, "FROZEN ❄  ~90% ChatGPT", { "font-size": 11.5, fill: C.sub });
      /* arrows */
      S("line", { x1: 164, y1: by + bh / 2, x2: 204, y2: by + bh / 2, stroke: C.dim, "stroke-width": 2 }, g);
      arrowHead(208, by + bh / 2, "r", C.dim, g);
      S("line", { x1: 430, y1: by + bh / 2, x2: 470, y2: by + bh / 2, stroke: C.dim, "stroke-width": 2 }, g);
      arrowHead(474, by + bh / 2, "r", C.dim, g);
      var flow = S("line", { x1: 646, y1: by + bh / 2, x2: 686, y2: by + bh / 2, stroke: C.teal, "stroke-width": 2 }, g);
      arrowHead(690, by + bh / 2, "r", C.teal, g);
      /* animated soft-prompt dots */
      var dots = [];
      for (var d = 0; d < 3; d++) dots.push(S("circle", { cx: 646, cy: by + bh / 2, r: 3.5, fill: C.teal }, g));
      /* prompt template */
      S("rect", { x: 46, y: 292, width: 868, height: 84, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 66, 320, "'###Human: <Img>", { "font-size": 13.5, fill: C.ink });
      TX(g, 220, 320, "[ soft prompt = image features ]", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(g, 472, 320, "</Img> What do you think of this logo design? ###Assistant:'", { "font-size": 13.5, fill: C.ink });
      TX(g, 66, 350, "The LLM cannot tell pseudo-words from real tokens — it just keeps talking.", { "font-size": 12, fill: C.sub });
      /* bottom strip */
      TX(g, 46, 412, "Only the orange layer receives gradients; the vision module is reusable BLIP-2, the brain is open-source Vicuna.", { "font-size": 12.5, fill: C.sub });
      TX(g, 46, 434, "Total trainable interface: one matrix. Total cost of the whole recipe: one afternoon.", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < dots.length; i++) {
            var p = (e * 1.6 + i * 0.33) % 1;
            dots[i].setAttribute("cx", (646 + p * 40).toFixed(1));
            dots[i].setAttribute("opacity", (0.4 + 0.6 * Math.sin(p * Math.PI)).toFixed(2));
          }
        }
      };
    });

  /* ================= Scene 3 — two-stage training ================= */
  step("Step 3: Stage 1 pretrains the projection on ~5M web caption pairs (CC + SBU + LAION): 20k steps, batch 256, 10 hours on 4 A100s. The model 'sees' but speaks broken — web captions do not match the LLM's style. Stage 2 fixes style with 3,500 pristine pairs: the model self-describes 5,000 images, ChatGPT repairs the text, humans filter; 400 steps, 7 minutes on one A100.",
    "Two stages: 5M noisy pairs teach vision, 3.5k pristine pairs teach style",
    function (g) {
      TX(g, 40, 124, "Stage 1 gives knowledge · Stage 2 gives usability", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left: stage 1 */
      S("rect", { x: 46, y: 148, width: 400, height: 240, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 62, 178, "STAGE 1 — CAPTION PRETRAINING", { "font-size": 13, "font-weight": 800, fill: C.blue });
      var s1 = ["data: Conceptual Captions + SBU + LAION", "~5M image-text pairs", "20,000 steps · batch 256", "4 × A100 (80GB) · ~10 hours"];
      for (var i = 0; i < s1.length; i++) TX(g, 62, 208 + i * 26, "·  " + s1[i], { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 62, y: 310, width: 368, height: 60, rx: 6, fill: "none", stroke: C.red, "stroke-width": 1 }, g);
      TX(g, 74, 332, "but outputs are broken:", { "font-size": 11.5, fill: C.red });
      TX(g, 74, 352, "'The bench is the... The bench is...'", { "font-size": 12, fill: C.red, "font-style": "italic" });
      /* right: stage 2 funnel */
      S("rect", { x: 470, y: 148, width: 444, height: 240, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 486, 178, "STAGE 2 — CURATED SELF-DESCRIPTIONS", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(g, 486, 206, "5,000 images → model self-describes in detail", { "font-size": 12.5, fill: C.sub });
      TX(g, 486, 228, "(+'###Human: Continue' if < 80 tokens)", { "font-size": 12, fill: C.dim });
      TX(g, 486, 252, "→ ChatGPT repair prompt fixes repetition & fragments", { "font-size": 12.5, fill: C.sub });
      TX(g, 486, 274, "→ rule filters + manual pass: only 3,500 / 5,000 survive", { "font-size": 12.5, fill: C.sub });
      TX(g, 486, 302, "400 steps · batch 12 · 1 × A100 · ~7 minutes", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      /* funnel animation */
      var fW = 300, fH = 26, fx = 560, fy = 320;
      var funnel = S("rect", { x: fx, y: fy, width: fW, height: fH, rx: 4, fill: C.grey, opacity: 0.6 }, g);
      var keep = S("rect", { x: fx, y: fy, width: fW, height: fH, rx: 4, fill: C.teal, opacity: 0.85 }, g);
      var fTx = TX(g, fx, fy + 48, "", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      /* bottom strip */
      TX(g, 46, 424, "Failure rates on 100 COCO images (Table 3): detailed captions 35% → 2% · poems 32% → 1% — for 7 minutes of training.", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          var w = fW * (1 - 0.3 * e);
          keep.setAttribute("width", w.toFixed(1));
          fTx.textContent = e > 0.5 ? "3,500 / 5,000 kept" : "5,000 → ...";
        }
      };
    });

  /* ================= Scene 4 — same eyes, different brain ================= */
  step("Step 4: The control experiment (Fig. 4). Ask all models to explain a meme. BLIP-2 produces a flat caption; BLIP-2 fine-tuned on the same stage-2 data still says 'A dog is a dog'; MiniGPT-4 explains the humor in prose. Same visual module, same curated data — the only variable is the LLM. Alignment to a strong LLM, not a bigger vision stack, is where the magic lives.",
    "Same eyes, different brain: the LLM is where the magic lives",
    function (g) {
      TX(g, 40, 124, "Same eyes, different brain", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(g, 40, 156, "Prompt (Fig. 4): meme image + 'Explain why this meme is funny.'", { "font-size": 13, fill: C.sub });
      var cards = [
        { x: 46, col: C.red, name: "BLIP-2 (vanilla)", lines: ["A dog laying down on", "the floor with the", "caption monday just", "Monday.", "", "(flat caption, no humor)"] },
        { x: 346, col: C.orange, name: "BLIP-2 + Stage-2 FT", lines: ["A dog is a dog.", "", "(trained on the SAME", "curated pairs —", "still no explanation)"] },
        { x: 646, col: C.teal, name: "MiniGPT-4 (Vicuna)", lines: ["The meme shows a dog", "lying on the floor with", "the caption 'Monday' —", "the humor is relatable", "Monday exhaustion... ", "...(full paragraph)"] }
      ];
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i];
        S("rect", { x: cd.x, y: 180, width: 268, height: 250, rx: 10, fill: "none", stroke: cd.col, "stroke-width": 1.5 }, g);
        TX(g, cd.x + 14, 210, cd.name, { "font-size": 13.5, "font-weight": 800, fill: cd.col });
        for (var j = 0; j < cd.lines.length; j++) {
          TX(g, cd.x + 14, 240 + j * 24, cd.lines[j], { "font-size": 12.5, fill: j === 0 ? C.ink : C.sub });
        }
      }
      /* bottom strip */
      TX(g, 46, 468, "One variable changed — the LLM — and a one-line caption becomes an explanation. The vision stack never changes.", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 46, 492, "This is the paper's central claim, visualized: advanced LLM = advanced multimodal model.", { "font-size": 12.5, fill: C.teal });
    });

  /* ================= Scene 5 — ablations ================= */
  step("Step 5: Ablations (Table 4, A-OKVQA). The plain linear layer (58.2) matches a full Q-Former bridge (56.9 without it) and beats deeper variants (3 extra layers: 49.7; fine-tuned Q-Former: 52.1). Extra machinery only hurts. Table 6 adds context: BLIP-2 scores 80.2 but was pretrained on 129M pairs — MiniGPT-4 reaches 58.2 with 5M, and 67.2 after fine-tuning Vicuna with LoRA.",
    "Ablations: one layer is enough — extra machinery only hurts",
    function (g) {
      TX(g, 40, 124, "Ablations (Table 4): the simplest interface wins", { "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(g, 40, 154, "A-OKVQA accuracy (GPT-4 judge)", { "font-size": 12.5, fill: C.sub });
      var rows = [
        { name: "MiniGPT-4 (1 layer)", v: 58.2, col: C.teal },
        { name: "w/o Q-Former", v: 56.9, col: C.blue },
        { name: "+ fine-tuned Q-Former", v: 52.1, col: C.orange },
        { name: "3-layer Q-Former", v: 49.7, col: C.purple }
      ];
      var bx = 330, scale = 4.6;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y0 = 180 + i * 54;
        TX(g, 310, y0 + 22, rows[i].name, { "font-size": 13, fill: C.ink, "text-anchor": "end" });
        S("rect", { x: bx, y: y0 + 6, width: 300, height: 22, rx: 4, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
        bars.push(S("rect", { x: bx, y: y0 + 6, width: 0, height: 22, rx: 4, fill: rows[i].col }, g));
        bars.push(TX(g, bx + 10, y0 + 22, "", { "font-size": 13, "font-weight": 800, fill: rows[i].col }));
      }
      /* right panel: Table 6 */
      S("rect", { x: 680, y: 168, width: 234, height: 218, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 696, 196, "CONTEXT (TABLE 6)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      TX(g, 696, 224, "BLIP-2: 80.2 A-OKVQA", { "font-size": 12.5, fill: C.ink });
      TX(g, 696, 244, "but 129M pretrain pairs", { "font-size": 12, fill: C.dim });
      TX(g, 696, 274, "MiniGPT-4: 58.2", { "font-size": 12.5, fill: C.ink });
      TX(g, 696, 294, "with only ~5M pairs", { "font-size": 12, fill: C.dim });
      TX(g, 696, 324, "+ LoRA on Vicuna:", { "font-size": 12.5, fill: C.ink });
      TX(g, 696, 344, "67.2 A-OKVQA", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      /* bottom strip */
      TX(g, 46, 434, "Dropping the Q-Former entirely costs 1.3 points — the linear layer is the load-bearing part.", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 46, 458, "Making it deeper or trainable makes things worse: the frozen LLM resists distribution shift.", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rows.length; i++) {
            var w = rows[i].v * scale * e;
            bars[i * 2].setAttribute("width", w.toFixed(1));
            bars[i * 2 + 1].setAttribute("x", (bx + w + 8).toFixed(1));
            bars[i * 2 + 1].textContent = (rows[i].v * e).toFixed(1);
          }
        }
      };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: Headline results. Human study on advanced tasks (Table 1): MiniGPT-4 averages 65/100 task success vs BLIP-2's 5/100 — memes 8 vs 0, recipes 18 vs 4, ads 19 vs 1, poems 20 vs 0. Coverage of 5,000 COCO images (Table 2): 66.2% meaningful vs 27.5%. And the stage-2 fix collapses failures from 35% to 2% (Table 3). The recipe cost: one linear layer, ~5M pairs, ~10 hours + 7 minutes.",
    "Headline: 65/100 vs 5/100 — alignment to a strong LLM works",
    function (g) {
      TX(g, 40, 124, "Headline results (Tables 1, 2, 3)", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left: Table 1 grouped bars */
      TX(g, 46, 158, "Task success /100 (Table 1)", { "font-size": 13, "font-weight": 700, fill: C.sub });
      var tasks = [
        { name: "memes", mg: 8, bl: 0 },
        { name: "recipes", mg: 18, bl: 4 },
        { name: "ads", mg: 19, bl: 1 },
        { name: "poems", mg: 20, bl: 0 },
        { name: "AVERAGE", mg: 65, bl: 5 }
      ];
      var bx = 170, scale = 2.2;
      var bars = [];
      for (var i = 0; i < tasks.length; i++) {
        var y0 = 176 + i * 50;
        TX(g, 150, y0 + 26, tasks[i].name, { "font-size": 12.5, fill: i === 4 ? C.ink : C.sub, "text-anchor": "end", "font-weight": i === 4 ? 800 : 400 });
        bars.push(S("rect", { x: bx, y: y0 + 4, width: 0, height: 13, rx: 3, fill: C.teal }, g));
        bars.push(S("rect", { x: bx, y: y0 + 21, width: 0, height: 13, rx: 3, fill: C.grey }, g));
        bars.push(TX(g, bx + 8, y0 + 15, "", { "font-size": 11.5, "font-weight": 700, fill: C.teal }));
        bars.push(TX(g, bx + 8, y0 + 32, "", { "font-size": 11.5, "font-weight": 700, fill: C.sub }));
      }
      TX(g, 46, 442, "■ MiniGPT-4", { "font-size": 12, fill: C.teal });
      TX(g, 160, 442, "■ BLIP-2", { "font-size": 12, fill: C.grey });
      /* right panel: Table 2 + 3 */
      S("rect", { x: 500, y: 158, width: 414, height: 130, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 516, 186, "COCO COVERAGE (TABLE 2, 5,000 IMAGES)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var c1 = S("rect", { x: 516, y: 200, width: 0, height: 18, rx: 4, fill: C.teal }, g);
      var l1 = TX(g, 524, 214, "", { "font-size": 12, "font-weight": 800, fill: C.teal });
      var c2 = S("rect", { x: 516, y: 226, width: 0, height: 18, rx: 4, fill: C.grey }, g);
      var l2 = TX(g, 524, 240, "", { "font-size": 12, "font-weight": 800, fill: C.sub });
      TX(g, 516, 268, "66.2% meaningful (3,310) vs 27.5% (1,376)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 500, y: 304, width: 414, height: 116, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 516, 332, "FAILURES AFTER STAGE 2 (TABLE 3)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      TX(g, 516, 360, "detailed captions: 35% → 2%", { "font-size": 13, fill: C.ink });
      TX(g, 516, 388, "poems: 32% → 1%", { "font-size": 13, fill: C.ink });
      TX(g, 516, 410, "cost: 400 steps · 7 minutes · 1 A100", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      /* bottom strip */
      TX(g, 46, 470, "Recipe cost: one linear layer + ~5M pairs · 10 h on 4×A100 + 7 min on 1×A100. Result: a demoable multimodal LLM.", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < tasks.length; i++) {
            var b = i * 4;
            var w1 = tasks[i].mg * scale * e, w2 = tasks[i].bl * scale * e;
            bars[b].setAttribute("width", Math.max(w1, tasks[i].mg > 0 ? 2 : 0).toFixed(1));
            bars[b + 1].setAttribute("width", w2.toFixed(1));
            bars[b + 2].setAttribute("x", (bx + w1 + 6).toFixed(1));
            bars[b + 2].textContent = Math.round(tasks[i].mg * e);
            bars[b + 3].setAttribute("x", (bx + w2 + 6).toFixed(1));
            bars[b + 3].textContent = Math.round(tasks[i].bl * e);
          }
          var w3 = 380 * 0.662 * e, w4 = 380 * 0.275 * e;
          c1.setAttribute("width", w3.toFixed(1));
          c2.setAttribute("width", w4.toFixed(1));
          l1.setAttribute("x", (516 + w3 + 8).toFixed(1));
          l2.setAttribute("x", (516 + w4 + 8).toFixed(1));
          l1.textContent = e > 0.5 ? "66.2%" : "";
          l2.textContent = e > 0.5 ? "27.5%" : "";
        }
      };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MiniGPT-4: One Linear Layer Between Two Frozen Models", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhu et al. — ICLR 2024 — one linear layer aligns frozen BLIP-2 vision features into frozen Vicuna", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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