/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the forgetting problem ============ */
  step("Fine-tuning an LLM on image-text pairs erodes its language: CogVLM's Fig. 3 shows MMLU collapsing to 24.9 by step 2500. Shallow alignment avoids this but caps vision performance.",
       "Sec 1 · Fig 3", function (g) {
      S("rect", { x: 40, y: 118, width: 430, height: 250, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 148, "Train the LLM on image-text directly", { "font-size": 14, "font-weight": 800, fill: C.ink, opacity: 0 });
      S("line", { x1: 80, y1: 330, x2: 430, y2: 330, stroke: C.dim, opacity: 0 }, g);
      S("line", { x1: 80, y1: 330, x2: 80, y2: 180, stroke: C.dim, opacity: 0 }, g);
      S("path", { d: "M 80 210 L 150 234 L 220 272 L 290 302 L 360 322 L 420 328", fill: "none", stroke: C.red, "stroke-width": 3, opacity: 0 }, g);
      S("circle", { cx: 420, cy: 328, r: 5, fill: C.red, opacity: 0 }, g);
      TX(g, 428, 316, "24.9", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "end", opacity: 0 });
      TX(g, 250, 352, "MMLU score — drops to 24.9 at 2,500 steps (Fig. 3)", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 60, 176, "PaLM-E: up to 87.3% NLG loss", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 194, "when an 8B LM adapts this way", { "font-size": 11, fill: C.dim, opacity: 0 });
      S("rect", { x: 490, y: 118, width: 430, height: 118, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 510, 146, "Way 1 — shallow alignment (BLIP-2, Qwen-VL)", { "font-size": 13, "font-weight": 800, fill: C.blue, opacity: 0 });
      TX(g, 510, 170, "adapter maps vision into the frozen LLM's input space", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 510, 190, "no forgetting — but the LLM must interpret raw", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 510, 208, "visual features alone: cross-modal performance caps", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 490, y: 250, width: 430, height: 118, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 510, 278, "Way 2 — keep training the LLM deeply", { "font-size": 13, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, 510, 302, "fuses better, but pays the forgetting tax", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 510, 322, "(the red curve) — and risks PaLM-E-style collapse", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 392, width: 880, height: 46, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 421, "CogVLM's bet: freeze the LLM entirely — add a trainable visual expert inside every layer (LoRA-style, not P-Tuning-style).", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - four components ============ */
  step("CogVLM stitches four components: a frozen EVA2-CLIP-E ViT, a 2-layer SwiGLU adapter, a frozen Vicuna-1.5-7B, and a visual expert per layer. All image tokens share one RoPE position id.",
       "Sec 2.1 · Fig 4(a)", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 150, width: 140, height: 80, rx: 10, fill: C.blue, "fill-opacity": 0.16, stroke: C.blue, opacity: 0 }, g);
      TX(g, 110, 184, "Image", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 110, 206, "any resolution", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(184, 190, 226, 190, C.dim, g);
      S("rect", { x: 230, y: 150, width: 190, height: 80, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 325, 180, "EVA2-CLIP-E ViT", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 325, 202, "frozen · final layer removed", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(424, 190, 466, 190, C.dim, g);
      S("rect", { x: 470, y: 150, width: 190, height: 80, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 565, 180, "SwiGLU MLP adapter", { "font-size": 13.5, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 565, 202, "2 layers · trainable", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(664, 190, 706, 190, C.dim, g);
      S("rect", { x: 710, y: 150, width: 170, height: 80, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, opacity: 0 }, g);
      TX(g, 795, 176, "concat with text", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 795, 196, "one shared RoPE", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 795, 212, "position id", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(795, 234, 795, 286, C.dim, g);
      ar(795, 286, 500, 286, C.dim, g);
      S("rect", { x: 40, y: 290, width: 700, height: 96, rx: 10, fill: "#151c24", stroke: C.purple, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 60, 320, "Vicuna-1.5-7B — frozen during pretraining", { "font-size": 14.5, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, 60, 346, "every layer gains a visual expert: image tokens use it, text tokens keep the original weights", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 60, 368, "(next scene zooms into one layer)", { "font-size": 11, fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 410, width: 880, height: 44, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 480, 437, "Trainable after pretraining: 6.5B (expert + adapter) · parameters double, FLOPs per token stay the same.", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - visual expert inside one layer ============ */
  step("Inside each layer, hidden states split by modality: image tokens go through the expert's QKV + FFN (trainable, initialized from the LLM's weights), text tokens through the frozen originals.",
       "Sec 2.1 · Eqs 1–5", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 200, width: 150, height: 70, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 115, 228, "X (all tokens)", { "font-size": 12.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 115, 250, "concat(X_I, X_T)", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(194, 220, 246, 180, C.purple, g);
      ar(194, 250, 246, 290, C.dim, g);
      S("rect", { x: 250, y: 140, width: 290, height: 92, rx: 10, fill: C.purple, "fill-opacity": 0.16, stroke: C.purple, opacity: 0 }, g);
      TX(g, 395, 168, "Visual expert — QKV + FFN", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 395, 190, "trainable · same shapes as LLM", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 395, 210, "initialized from LLM weights (a copy", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 395, 226, "that drifts only on image tokens)", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 250, y: 250, width: 290, height: 80, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 395, 278, "Frozen Vicuna QKV + FFN", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 395, 300, "text tokens — never touched", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(544, 186, 606, 226, C.purple, g);
      ar(544, 290, 606, 250, C.dim, g);
      S("rect", { x: 610, y: 190, width: 310, height: 96, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 765, 218, "concat → next layer", { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 765, 240, "causal mask on ALL attention,", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 765, 258, "including among image tokens", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 356, width: 430, height: 46, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 255, 378, "Each token uses ONE weight set:", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 255, 394, "params ×2 · FLOPs per token unchanged", { "font-size": 11, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 490, y: 356, width: 430, height: 46, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 705, 378, "Table 4: training the expert beats training", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 705, 394, "the LLM at equal params (VQAv2 80.0 vs 78.9)", { "font-size": 11, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 414, width: 880, height: 42, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 440, "No image in the sequence → every token follows the frozen path: text-only behavior is exactly Vicuna's.", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - two-stage recipe ============ */
  step("Pretraining runs in two stages: 120k captioning iterations on ~1.5B filtered images, then 60k mixing in referring-expression grounding — with the last 30k at 490×490 for small objects.",
       "Sec 2.2", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 122, width: 420, height: 206, rx: 10, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 60, 152, "Stage 1 — captions only", { "font-size": 14.5, "font-weight": 800, fill: C.blue, opacity: 0 });
      var s1 = ["~1.5B images: LAION-2B + COYO-700M, filtered", "(broken URLs, NSFW, noisy captions, aspect > 6)", "120,000 iterations · batch size 8,192", "resolution 224×224", "goal: teach the expert to describe images"];
      for (var i = 0; i < 5; i++) TX(g, 60, 182 + i * 26, "· " + s1[i], { "font-size": 11.5, fill: i < 2 ? C.dim : C.sub, opacity: 0 });
      ar(464, 224, 494, 224, C.dim, g);
      S("rect", { x: 500, y: 122, width: 420, height: 206, rx: 10, fill: "#151c24", stroke: C.purple, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 520, 152, "Stage 2 — add grounding (REC)", { "font-size": 14.5, "font-weight": 800, fill: C.purple, opacity: 0 });
      var s2 = ["+ 40M crafted images: spaCy nouns × GLIPv2 boxes", "60,000 iterations · batch size 1,024", "last 30,000 at 490×490 (sharpens small objects)", "answers: [[x0,y0,x1,y1]], coords 000–999", "goal: make expert attention spatial, not just descriptive"];
      for (var j = 0; j < 5; j++) TX(g, 520, 182 + j * 26, "· " + s2[j], { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 352, width: 880, height: 62, rx: 10, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 60, 378, "Alignment (SFT): 6,000 iterations · lr 1e-5 · batch 1,024 — visual encoder unfrozen at 1/10 lr", { "font-size": 12.5, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 60, 400, "CogVLM-Chat: VQAv2/OKVQA/TextVQA/OCRVQA/ScienceQA + corrected LLaVA-Instruct, LRV, LLaVAR  ·  Grounding: RefCOCO, Visual7W, VisualGenome…", { "font-size": 10.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 426, width: 880, height: 30, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 446, "Trainable at the end: 6.5B parameters — the 7B LLM itself never moved.", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - benchmark bars (Table 2) ============ */
  step("Table 2: CogVLM-Chat (7B LLM) beats LLaVA-1.5-7B on all shown benchmarks and even out-scores Emu2-Chat (LLaMA-33B) on MM-Vet and MMBench.",
       "Table 2 · Sec 3.3", function (g) {
      var groups = [["MM-Vet", [["CogVLM-Chat", 51.1, C.teal], ["LLaVA-1.5-7B", 30.5, C.blue], ["Emu2-Chat-33B", 48.5, C.dim]]],
                    ["MMBench", [["CogVLM-Chat", 77.6, C.teal], ["LLaVA-1.5-7B", 64.3, C.blue], ["Emu2-Chat-33B", 63.6, C.dim]]],
                    ["VQAv2", [["CogVLM-Chat", 82.3, C.teal], ["LLaVA-1.5-7B", 78.5, C.blue], ["Emu2-Chat-33B", 84.9, C.dim]]]];
      for (var k = 0; k < 3; k++) {
        var gx = 40 + k * 300;
        TX(g, gx + 140, 134, groups[k][0], { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        for (var i = 0; i < 3; i++) {
          var by = 152 + i * 42;
          var w = Math.max(12, groups[k][1][i][1] / 85 * 138);
          S("rect", { x: gx + 104, y: by, width: w, height: 27, rx: 6, fill: groups[k][1][i][2], "fill-opacity": groups[k][1][i][2] === C.teal ? 0.85 : 0.5, opacity: 0 }, g);
          TX(g, gx + 96, by + 18, groups[k][1][i][0], { "font-size": 10.5, fill: C.sub, "text-anchor": "end", opacity: 0 });
          TX(g, gx + 104 + w + 6, by + 18, String(groups[k][1][i][1]), { "font-size": 12, "font-weight": 800, fill: groups[k][1][i][2], opacity: 0 });
        }
      }
      S("rect", { x: 40, y: 296, width: 880, height: 54, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 318, "+15.7 MM-Vet over LLaVA-1.5-13B · +9.9 MMBench over LLaVA-1.5-7B — with a 7B LLM.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 340, "* = trained in SFT; zero-shot elsewhere. Emu2-Chat keeps VQAv2 lead (84.9 vs 82.3).", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 372, width: 880, height: 62, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      var more = [["ScienceQA", "91.2"], ["OCRVQA", "73.8"], ["SEED", "72.5"], ["POPE", "87.9"], ["MMMU", "41.1"], ["MathVista", "34.5"]];
      for (var m = 0; m < 6; m++) {
        var mx = 70 + m * 145;
        TX(g, mx, 396, more[m][0], { "font-size": 11, fill: C.sub, opacity: 0 });
        TX(g, mx, 420, more[m][1], { "font-size": 16, "font-weight": 800, fill: C.ink, opacity: 0 });
      }
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline: grounding SOTA ============ */
  step("On grounding, the generalist ties the specialists: CogVLM-Grounding leads RefCOCO val (92.76) over UNINEXT-H (92.64), and posts SOTA on 5 of 9 splits.",
       "Tables 1, 3 · Sec 3.4", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 120, width: 520, height: 262, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 148, "RefCOCO val (Table 3) — bars zoomed from 85", { "font-size": 13, "font-weight": 800, fill: C.ink, opacity: 0 });
      var bars = [["CogVLM (ours)", 92.76, C.teal], ["UNINEXT-H", 92.64, C.blue], ["ONE-PEACE", 92.58, C.blue], ["Qwen-VL", 89.36, C.dim]];
      for (var i = 0; i < 4; i++) {
        var by = 168 + i * 52;
        var w = (bars[i][1] - 85) / 8 * 300;
        TX(g, 178, by + 20, bars[i][0], { "font-size": 11.5, fill: C.sub, "text-anchor": "end", opacity: 0 });
        S("rect", { x: 190, y: by, width: w, height: 30, rx: 6, fill: bars[i][2], "fill-opacity": bars[i][2] === C.teal ? 0.85 : 0.5, opacity: 0 }, g);
        TX(g, 190 + w + 8, by + 20, String(bars[i][1]), { "font-size": 12.5, "font-weight": 800, fill: bars[i][2], opacity: 0 });
      }
      S("rect", { x: 580, y: 120, width: 340, height: 262, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 600, 148, "Also state-of-the-art", { "font-size": 13, "font-weight": 800, fill: C.ink, opacity: 0 });
      var st = [["5 of 9 splits", "SOTA vs generalists + specialists", C.teal], ["90.79", "RefCOCOg test — beats UNINEXT-H 89.27", C.teal], ["94.9", "Flickr30K CIDEr, +9.1 over Qwen-VL", C.blue], ["132.6", "NoCaps val OOD — vs GIT2 130.6 w/ 10% data", C.blue]];
      for (var j = 0; j < 4; j++) {
        var sy = 172 + j * 52;
        TX(g, 600, sy + 14, st[j][0], { "font-size": 15, "font-weight": 800, fill: st[j][2], opacity: 0 });
        TX(g, 600, sy + 32, st[j][1], { "font-size": 10.5, fill: C.sub, opacity: 0 });
      }
      TX(g, 480, 412, "One 17B generalist matches specialist grounding models — language skills stay frozen and intact.", { "font-size": 14.5, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 442, "SOTA across 17 cross-modal benchmarks · weights + grounding data open-sourced (THUDM/CogVLM).", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "CogVLM: Visual Expert for Pretrained Language Models", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Weihan Wang, Qingsong Lv, Wenmeng Yu, et al. · Tsinghua University / Zhipu AI · arXiv 2023", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();